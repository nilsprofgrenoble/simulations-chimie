import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, VoirCorrection, lireNombre, Formule } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti2FisModele";
import { VERT, ORANGE, BLEU } from "./Sti2dPileCommun";
import { SceneReaction, SceneCentrale, SceneBalance, SceneKilo, CarteGenres, CarteDefaut, CarteEnergie, CarteKilo } from "./Sti2FisScenes";

// ====================================================
// SIM 489 — « Fission et fusion : défaut de masse et énergie libérée » (Tle STI2D, chapitre « Propriétés des matériaux et organisation de la matière »).
//  Capacités et modèle : en-tête de sti2FisModele.js. Fil : le réacteur d'une centrale, puis la fusion du projet ITER.
//  Notations (ordre d'apparition) : m (masse, kg), Δm (défaut de masse, kg), E (énergie libérée, J), c (vitesse de la lumière, m/s).
// ====================================================
const { NB, nbf, sci, puissance10, REACTIONS, PETROLE } = M;
const SIM_ID = 489, CLE = 'sti2-fission-p1';
declarerDefis(SIM_ID, [['type', 'Fission ou fusion ?'], ['defaut', 'Calculer un défaut de masse'], ['energie', 'Calculer l’énergie libérée']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_DM = <Formule><mi>Δ</mi><mi>m</mi><mo>=</mo><msub><mi>m</mi><mtext>avant</mtext></msub><mo>−</mo><msub><mi>m</mi><mtext>après</mtext></msub></Formule>;
const F_E = <Formule><mi>E</mi><mo>=</mo><mi>Δ</mi><mi>m</mi><mo>×</mo><msup><mi>c</mi><mn>2</mn></msup></Formule>;
const STYLE_ETROIT = '@media (max-width: 700px) { [data-scene-haut]:has(.sp-fis) { max-height: 46vh; } [data-scene-haut] .sp-fis svg { max-height: 40vh; } }';
const EQ = ({ k }) => <div style={{ fontSize: 17, fontWeight: 700, textAlign: 'center', margin: '8px 0' }}>{M.equation(k)}</div>;
const F1 = REACTIONS.fis1, DT = REACTIONS.dt;
const A1 = M.total(F1.avant), B1 = M.total(F1.apres), D1 = M.defaut('fis1'), E1 = M.energieR('fis1'), D2 = M.defaut('dt'), E2 = M.energieR('dt'), N1 = 2.56e24, EK1 = 7.6e13;

export function SimulationFissionSti2() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviT, noterT] = useCompteurDefi(), [suiviM, noterM] = useCompteurDefi(), [suiviE, noterE] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const [tir, setTir] = useState(0), [peser, setPeser] = useState(false);
  const tg = useHorloge(enGuide, `guide${guide.etape}`, 5);
  const DR = 3.5, tr = useHorloge(enGuide && tir > 0, `tir${tir}`, DR), uR = tir ? Math.min(1, tr / DR) : 0;
  const ETAPES = [
    { id: 'centrale', titre: 'Une centrale sans flamme',
      texte: <>Cette centrale alimente une grande ville en électricité. Rien n’y brûle. Dans son réacteur, des noyaux d’<strong>uranium 235</strong> se transforment, et l’eau qui les entoure chauffe fortement.</>,
      tache: { type: 'qcm', q: 'D’où vient l’énergie produite dans le réacteur ?', ordreFixe: true, bonne: 1,
        options: ['De la combustion de l’uranium dans l’air', 'De la transformation des noyaux d’uranium eux-mêmes', 'Du frottement de l’eau qui circule très vite dans les tuyaux'],
        expl: 'C’est une réaction nucléaire : les noyaux changent. Dans une combustion, au contraire, les noyaux restent les mêmes.', indice: 'Rien ne brûle : qu’est-ce qui se transforme ?' } },
    { id: 'lancer', titre: 'Un neutron suffit',
      texte: <>On bombarde un noyau d’uranium 235 avec un <strong>neutron</strong>, une particule sans charge. Lancez-le et observez ce qui sort.
        <div style={{ marginTop: 8 }}><button type="button" onClick={() => setTir(n => n + 1)} style={styleBouton(true, ORANGE)}>{tir ? 'Recommencer' : 'Lancer le neutron'}</button></div></>,
      tache: { type: 'action', ok: uR >= 1, consigne: uR >= 1 ? 'Le noyau s’est cassé en deux gros morceaux, et des neutrons sont libérés. Ils peuvent casser d’autres noyaux.' : 'Lancez le neutron et attendez la fin.' } },
    { id: 'fission', titre: 'Un nom pour cette réaction',
      texte: <>Voici l’équation de ce qui vient de se produire :<EQ k="fis1"/></>,
      tache: { type: 'qcm', q: 'Comment appelle-t-on cette réaction ?', ordreFixe: true, bonne: 2,
        options: ['Une fusion', 'Une combustion', 'Une fission', 'Une désintégration α'],
        expl: 'Fission : un noyau lourd se casse en deux noyaux plus légers. Elle est ici provoquée par un neutron.', indice: 'Comparez la taille des noyaux avant et après.' } },
    { id: 'fusion', titre: 'L’autre sens',
      texte: <>Dans le projet <strong>ITER</strong>, on veut obtenir une autre réaction, entre deux formes de l’hydrogène, le deutérium et le tritium :<EQ k="dt"/></>,
      tache: { type: 'qcm', q: 'Comment appelle-t-on cette réaction ?', ordreFixe: true, bonne: 0,
        options: ['Une réaction de fusion', 'Une réaction de fission', 'Une réaction de combustion', 'Une désintégration β'],
        expl: 'Fusion : deux noyaux légers s’unissent pour former un noyau plus lourd. C’est aussi ce qui se passe au cœur du Soleil.', indice: 'Les deux noyaux de départ sont très légers. Que devient leur assemblage ?' } },
    { id: 'peser', titre: 'Peser avant et après',
      retenirTitre: 'Fission ou fusion', retenir: <CarteGenres/>,
      texte: <>Revenons à la fission. Comparez la masse totale des noyaux de départ à celle des noyaux produits.
        <div style={{ marginTop: 8 }}><button type="button" onClick={() => setPeser(true)} style={styleBouton(true, ORANGE)}>Peser les noyaux</button></div></>,
      tache: { type: 'action', ok: peser, consigne: peser ? 'La masse après est un peu plus petite que la masse avant.' : 'Appuyez sur « Peser les noyaux ».' } },
    { id: 'defaut', titre: 'La masse qui manque',
      texte: <>La différence s’appelle le <strong>défaut de masse</strong>, noté Δm :{F_DM}Masse avant : <strong>{nbf(A1, 4)}{NB}×{NB}10⁻²⁷{NB}kg</strong>. Masse après : <strong>{nbf(B1, 4)}{NB}×{NB}10⁻²⁷{NB}kg</strong>.</>,
      tache: { type: 'num', q: 'Défaut de masse Δm, en 10⁻²⁷ kg', unite: '× 10⁻²⁷ kg', vrai: D1, tol: 0.005, affiche: v => nbf(v, 4),
        aide: 'Écrivez seulement le nombre placé devant × 10⁻²⁷.',
        calcul: () => ['Δm = m avant − m après', `Δm = ${nbf(A1, 4)} − ${nbf(B1, 4)} = ${nbf(D1, 4)} × 10⁻²⁷ kg`],
        pieges: [[-D1, 'La soustraction est inversée : c’est la masse avant moins la masse après.'], [A1 + B1, 'Il faut soustraire les deux masses, pas les ajouter.']],
        expl: `Soit ${sci(D1 * 1e-27)} kg : moins d’un millième de la masse de départ.`, indice: 'Soustrayez la plus petite masse de la plus grande.' } },
    { id: 'ou', titre: 'Où est passée cette masse ?',
      retenirTitre: 'Défaut de masse', retenir: <CarteDefaut/>,
      texte: <>Il manque <strong>{sci(D1 * 1e-27)}{NB}kg</strong> après la réaction, alors que le nombre de nucléons n’a pas changé.</>,
      tache: { type: 'qcm', q: 'Qu’est devenue cette masse ?', ordreFixe: true, bonne: 1,
        options: ['Des neutrons se sont perdus hors du réacteur', 'Elle est devenue de l’énergie libérée', 'Un gaz s’est échappé par les tours'],
        expl: 'La masse perdue correspond à de l’énergie libérée. C’est la relation d’Einstein.', indice: 'Tous les neutrons sont comptés. Que produit un réacteur ?' } },
    { id: 'energie', titre: 'L’énergie d’une seule fission',
      texte: <>L’énergie libérée E se calcule à partir du défaut de masse, avec la vitesse de la lumière <strong>c{NB}={NB}3,00{NB}×{NB}10⁸{NB}m/s</strong> :{F_E}Ici, <strong>Δm{NB}={NB}{sci(D1 * 1e-27)}{NB}kg</strong>.</>,
      tache: { type: 'num', q: 'Énergie E libérée par une fission', unite: 'J', vrai: E1, tol: 0.02, affiche: v => sci(v), aide: 'Pour écrire 3 × 10⁻¹¹, tapez 3e-11.',
        calcul: () => ['E = Δm × c²', `E = ${sci(D1 * 1e-27)} × (3,00 × 10⁸)² = ${sci(E1)} J`],
        pieges: [[D1 * 1e-27 * M.C, 'La vitesse de la lumière est au carré.'], [D1 * M.C * M.C, 'Δm doit être en kilogrammes, avec son 10⁻²⁷.'], [D1 * 1e-27 / (M.C * M.C), 'Il faut multiplier par c², pas diviser.']],
        expl: 'C’est minuscule, mais il s’agit d’un seul noyau.', indice: 'Élevez c au carré, puis multipliez par Δm.' } },
    { id: 'kilo', titre: 'Un kilogramme d’uranium',
      retenirTitre: 'Énergie libérée', retenir: <CarteEnergie/>,
      texte: <>Un kilogramme d’uranium 235 contient <strong>{sci(N1)}</strong> noyaux. Chacun libère <strong>{sci(E1)}{NB}J</strong> en se cassant.</>,
      tache: { type: 'num', q: 'Énergie libérée par 1 kg d’uranium 235', unite: 'J', vrai: EK1, tol: 0.03, affiche: v => sci(v, 1), aide: 'Pour écrire 3 × 10⁹, tapez 3e9.',
        calcul: () => ['E totale = nombre de noyaux × énergie d’une fission', `E totale = ${sci(N1)} × ${sci(E1)} = ${sci(EK1, 1)} J`],
        pieges: [[N1 / E1, 'Il faut multiplier le nombre de noyaux par l’énergie d’un seul.'], [E1, 'C’est l’énergie d’un seul noyau.']],
        expl: 'On suppose que tous les noyaux se cassent.', indice: 'Autant de fois l’énergie d’une fission qu’il y a de noyaux.' } },
    { id: 'petrole', titre: 'Face au pétrole',
      texte: <>En brûlant, <strong>1{NB}kg</strong> de pétrole libère environ <strong>{sci(PETROLE, 1)}{NB}J</strong>. Un kilogramme d’uranium 235 en libère {sci(EK1, 1)}{NB}J.</>,
      tache: { type: 'qcm', q: 'Combien de pétrole faut-il pour égaler 1 kg d’uranium ?', ordreFixe: true, bonne: 3,
        options: ['Environ 2 kilogrammes, soit un bidon', 'Environ 1800 kilogrammes, soit une voiture', 'Environ 18 tonnes, soit un camion citerne plein', 'Environ 1800 tonnes, soit 60 camions citernes'],
        expl: `${sci(EK1, 1)} divisé par ${sci(PETROLE, 1)} donne environ 1,8 million de kilogrammes, soit 1800 tonnes.`, indice: 'Divisez une énergie par l’autre : vous obtenez des kilogrammes.' } },
    { id: 'fusionE', titre: 'Et la fusion ?',
      retenirTitre: 'Par kilogramme', retenir: <CarteKilo/>,
      texte: <>Pour la fusion deutérium-tritium, le défaut de masse vaut <strong>Δm{NB}={NB}{sci(D2 * 1e-27)}{NB}kg</strong>. On a toujours c{NB}={NB}3,00{NB}×{NB}10⁸{NB}m/s.<EQ k="dt"/></>,
      tache: { type: 'num', q: 'Énergie E libérée par une fusion', unite: 'J', vrai: E2, tol: 0.02, affiche: v => sci(v), aide: 'Pour écrire 3 × 10⁻¹², tapez 3e-12.',
        calcul: () => ['E = Δm × c²', `E = ${sci(D2 * 1e-27)} × (3,00 × 10⁸)² = ${sci(E2)} J`],
        pieges: [[D2 * 1e-27 * M.C, 'La vitesse de la lumière est au carré.'], [E1, 'C’est l’énergie de la fission : prenez le Δm de la fusion.']],
        expl: 'C’est dix fois moins que pour une fission.', indice: 'Même relation que pour la fission, avec le nouveau Δm.' } },
    { id: 'comparer', titre: 'Un paradoxe ?',
      texte: <>Une fusion libère dix fois moins d’énergie qu’une fission. Pourtant, <strong>1{NB}kg</strong> de deutérium et tritium libère <strong>{sci(M.energieParKg('dt'), 1)}{NB}J</strong>, contre {sci(EK1, 1)}{NB}J pour l’uranium.</>,
      tache: { type: 'qcm', q: 'Comment l’expliquer ?', ordreFixe: true, bonne: 2,
        options: ['La fusion ne perd aucune masse, elle tire son énergie de la seule chaleur', 'La vitesse de la lumière est plus grande dans la fusion', 'Dans 1 kg, il y a bien plus de noyaux légers, donc de réactions'],
        expl: 'Les noyaux de la fusion sont très légers : 1 kg permet environ 50 fois plus de réactions que 1 kg d’uranium.', indice: 'Combien de petits noyaux faut-il pour faire 1 kg ?' } },
    { id: 'bilan', titre: 'Le bilan',
      texte: <><ul style={ULS}><li>fission : un noyau lourd se casse ; fusion : des noyaux légers s’unissent{NB};</li><li>fission de l’uranium : Δm{NB}={NB}{sci(D1 * 1e-27)}{NB}kg, E{NB}={NB}{sci(E1)}{NB}J{NB};</li><li>1{NB}kg d’uranium 235 vaut environ 1800 tonnes de pétrole, sans CO₂ à la combustion{NB};</li><li>mais la fission laisse des déchets radioactifs, et la fusion n’est pas encore exploitée.</li></ul>
        <div style={{ marginTop: 6 }}>À vous d’explorer : essayez d’autres réactions, et changez la quantité de combustible.</div></>,
      tache: null },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id, reussi = !!(guide.reussies && guide.reussies[idx]);
  const sceneGuide = () => {
    const boite = x => <div className="sp-fis"><style>{STYLE_ETROIT}</style>{x}</div>;
    if (idE === 'lancer') return boite(<SceneReaction u={uR} t={tg} etroit={etroit}/>);
    if (idE === 'fission') return boite(<SceneReaction u={1} etroit={etroit}/>);
    if (idE === 'fusion') return boite(<SceneReaction r="dt" u={reussi ? 1 : 0} t={tg} etroit={etroit}/>);
    if (idE === 'peser') return boite(<SceneBalance compare={peser} etroit={etroit}/>);
    if (idE === 'defaut' || idE === 'ou') return boite(<SceneBalance compare ecart={reussi || idE === 'ou'} etroit={etroit}/>);
    if (idE === 'energie') return boite(<SceneReaction u={1} etroit={etroit}/>);
    if (idE === 'kilo') return boite(<SceneKilo montre={reussi ? ['fission'] : []} etroit={etroit}/>);
    if (idE === 'petrole') return boite(<SceneKilo montre={['petrole', 'fission']} etroit={etroit}/>);
    if (idE === 'fusionE') return boite(<SceneReaction r="dt" u={1} etroit={etroit}/>);
    if (idE === 'comparer') return boite(<SceneKilo etroit={etroit}/>);
    return <SceneCentrale t={tg} etroit={etroit}/>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('reaction'), [rx, setRx] = useState('fis1'), [passe, setPasse] = useState(0), [grammes, setGrammes] = useState(100), [comb, setComb] = useState('fis1');
  const tx = useHorloge(enExplore, `ex${vue}${passe}${rx}`, passe ? DR : 0), uX = passe ? Math.min(1, tx / DR) : 0, R = REACTIONS[rx];
  const EX = M.energieParKg(comb) * grammes / 1000, tonnes = EX / PETROLE / 1000, foyers = EX / 1.8e10;
  const puce = (n, v, c) => <div key={n} style={{ ...styleBoite, padding: '6px 6px', textAlign: 'center' }}><div style={{ fontSize: 12.5, color: KIT.txt2, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 15.5, fontWeight: 700, color: c || KIT.txt, fontVariantNumeric: 'tabular-nums' }}>{v}</div></div>;
  const rond = v => (v >= 1000 ? nbf(Number(v.toPrecision(2))) : nbf(v, v < 10 ? 1 : 0));
  const liste = <>{Object.entries(REACTIONS).map(([k, x]) => <option key={k} value={k}>{x.genre} : {x.nom}</option>)}</>;
  const exploration = (
    <div>
      <div style={{ maxWidth: 1100, margin: '0 auto 10px' }}><Seg label="Que voulez-vous explorer ?" valeur={vue} options={[['reaction', 'Une réaction'], ['quantite', 'Une quantité']]} onChange={v => { setVue(v); setPasse(0); }}/></div>
      {vue === 'reaction' ? <div className="fi-ex">
        <div className="fi-col">
          <div><SceneReaction r={rx} u={uX} t={tx} etroit={etroit}/></div>
          <button type="button" onClick={() => setPasse(n => n + 1)} style={{ ...styleBouton(true, ORANGE), justifySelf: 'center' }}>{passe ? 'Recommencer' : 'Lancer la réaction'}</button>
        </div>
        <div className="fi-col">
          <label style={{ ...lbl, fontWeight: 700 }}>Réaction<select value={rx} onChange={ev => { setRx(ev.target.value); setPasse(0); }} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{liste}</select></label>
          <div><SceneBalance r={rx} compare ecart etroit={etroit}/></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>{puce('défaut de masse Δm', `${sci(M.defaut(rx) * 1e-27)}${NB}kg`)}{puce('énergie libérée E', `${sci(M.energieR(rx))}${NB}J`, ORANGE)}</div>
          <div style={{ fontSize: 14, color: KIT.txt2, lineHeight: 1.5 }}>Réaction de {R.genre}, {R.lieu}.</div>
        </div>
      </div> : <div className="fi-ex">
        <div className="fi-col"><div><SceneKilo etroit={etroit}/></div></div>
        <div className="fi-col">
          <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
            <label style={{ ...lbl, fontWeight: 700 }}>Combustible nucléaire<select value={comb} onChange={ev => setComb(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{liste}</select></label>
            <label style={{ ...lbl, fontWeight: 700 }}>Masse : {nbf(grammes)}{NB}g<input type="range" min={1} max={1000} value={grammes} aria-label="Masse de combustible" aria-valuetext={`${grammes} grammes`} onChange={ev => setGrammes(Number(ev.target.value))} style={{ width: '100%', minHeight: 34 }}/></label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>{puce('énergie', `${sci(EX, 1)}${NB}J`, ORANGE)}{puce('pétrole équivalent', `${rond(tonnes)}${NB}t`)}{puce('logements pendant un an', rond(foyers))}</div>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Énergie libérée dans la réaction, si tous les noyaux réagissent. Une centrale en transforme environ un tiers en électricité. Logement : 5000{NB}kWh par an.</div>
        </div>
      </div>}
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('type');
  const nouveauDefi = g => setDefi(o => ({ d: M.tirageDefi(g, o && o.d), n: '', verifie: false, ok: false, msg: '' }));
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d, gagne = !!defi && defi.verifie && defi.ok, td = useHorloge(enDefi, d ? d.genre : '', 1.2);
  const complet = d && defi.n !== '';
  const juger = (ok, msg) => { setDefi(o => ({ ...o, verifie: true, ok, msg })); ({ type: noterT, defaut: noterM, energie: noterE })[d.genre](ok); };
  const verifier = () => {
    const x = lireNombre(defi.n), pr = (y, t = 0.02) => Math.abs(x - y) <= t * Math.abs(y);
    if (!Number.isFinite(x) || x <= 0) { setDefi(o => ({ ...o, verifie: true, ok: false, msg: 'Écrivez un nombre positif.' })); return; }
    const ok = pr(d.vrai, d.genre === 'defaut' ? 0.005 : 0.02);
    if (d.genre === 'defaut') juger(ok, ok ? 'Juste.' : pr(d.a + d.b) ? 'Il faut soustraire les deux masses.' : 'Masse avant moins masse après, sans arrondir les masses.');
    else juger(ok, ok ? 'Juste.' : pr(d.vrai / M.C) ? 'La vitesse de la lumière est au carré.' : pr(d.vrai / (M.C * M.C) / M.C / M.C) ? 'Il faut multiplier par c², pas diviser.' : 'Reprenez E = Δm × c², en faisant attention aux puissances de 10.');
  };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['type', 'Fission ou fusion'], ['defaut', 'Défaut de masse'], ['energie', 'Énergie']].map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {{ type: 'fission ou fusion ?', defaut: 'le défaut de masse', energie: 'l’énergie libérée' }[d.genre]}</div>
    {d.genre === 'type' && <><div style={lbl}>Quelle réaction est représentée par cette équation ?</div><div style={{ fontSize: 17, fontWeight: 700, textAlign: 'center', margin: '10px 0' }}>{d.eq}</div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>{['fission', 'fusion'].map(v => <button key={v} type="button" onClick={() => juger(v === d.vrai, v === d.vrai ? 'Juste.' : d.vrai === 'fission' ? 'Un noyau lourd se casse en deux : c’est une fission.' : 'Des noyaux légers s’unissent : c’est une fusion.')} style={{ ...styleBouton(true, BLEU), minWidth: 110 }}>{v}</button>)}</div></>}
    {d.genre === 'defaut' && <><div style={lbl}>Pour la réaction {M.equation(d.k)}, la masse des noyaux vaut <strong>{nbf(d.a, 4)}{NB}×{NB}10⁻²⁷{NB}kg</strong> avant et <strong>{nbf(d.b, 4)}{NB}×{NB}10⁻²⁷{NB}kg</strong> après. Quel est le défaut de masse&nbsp;?</div></>}
    {d.genre === 'energie' && <div style={lbl}>Une réaction nucléaire a un défaut de masse <strong>Δm{NB}={NB}{nbf(d.m, 1)}{NB}×{NB}{puissance10(d.e)}{NB}kg</strong>. Avec c{NB}={NB}3,00{NB}×{NB}10⁸{NB}m/s, quelle énergie libère-t-elle&nbsp;?</div>}
    {d.genre !== 'type' && <><label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>{d.genre === 'defaut' ? 'Δm' : 'E'}<span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={defi.n} onChange={ev => setDefi(o => ({ ...o, n: ev.target.value, verifie: false }))} inputMode={d.genre === 'energie' ? 'text' : 'decimal'} aria-label="Votre réponse" style={{ ...champ, width: 130 }}/>{d.genre === 'defaut' ? '× 10⁻²⁷ kg' : 'J'}</span></label>
      {d.genre === 'energie' && <div style={{ fontSize: 12.5, color: KIT.txt2, marginTop: 4 }}>Pour écrire 3 × 10⁻¹¹, tapez 3e-11.</div>}</>}
    <IndiceDefi key={JSON.stringify(d)} cache={gagne}>{{ type: <>Regardez les nombres de nucléons : part-on d’un noyau lourd ou de noyaux légers ?</>, defaut: F_DM, energie: <>{F_E} avec Δm en kg.</> }[d.genre]}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      {d.genre !== 'type' && <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>}
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(`${defi.ok ? '✓' : '✗'} ${defi.msg}`)}</div>}
    <VoirCorrection visible={d.genre !== 'type' && defi.verifie && !defi.ok && complet} key={defi.msg}>
      {d.genre === 'defaut' && <div>Δm = {nbf(d.a, 4)} − {nbf(d.b, 4)} = {nbf(d.vrai, 4)}{NB}× 10⁻²⁷ kg.</div>}
      {d.genre === 'energie' && <div>E = {nbf(d.m, 1)} × {puissance10(d.e)} × (3,00 × 10⁸)² = {sci(d.vrai)}{NB}J.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'defaut') return <SceneBalance r={d.k} compare ecart={gagne} etroit={etroit}/>;
    return <SceneCentrale t={td} etroit={etroit}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Masses des noyaux</strong> : valeurs des tables de masses atomiques, électrons retirés. La balance est un dessin : on ne pèse pas un noyau, et son inclinaison est très exagérée.</li>
      <li><strong>Fission</strong> : un noyau d’uranium peut se casser de nombreuses façons ; deux exemples sont montrés. Les noyaux produits sont eux-mêmes radioactifs.</li>
      <li><strong>Un kilogramme</strong> : on suppose que tous les noyaux réagissent, ce qui n’arrive jamais en vrai. Le combustible d’une centrale ne contient que quelques pour cent d’uranium 235.</li>
      <li><strong>Pétrole</strong> : {sci(PETROLE, 1)}{NB}J/kg, ordre de grandeur.</li>
      <li><strong>Fusion</strong> : elle demande une température de l’ordre de 100 millions de degrés. ITER est un projet de recherche ; aucune centrale à fusion n’existe.</li>
      <li><strong>Dessins</strong> : les nucléons ne sont pas tous représentés pour les gros noyaux, et les noyaux ne sont pas à l’échelle.</li>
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
        .fi-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .fi-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .fi-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; max-width: 1100px; margin: 0 auto; }
        @media (min-width: 1000px) { .fi-ex { grid-template-columns: minmax(0, 1.15fr) minmax(300px, 1fr); } }
        .fi-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .fi-ex > *, .fi-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Fission et fusion : défaut de masse et énergie libérée</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment quelques grammes de noyaux peuvent-ils remplacer des tonnes de pétrole ?</div>
      {!enExplore && <div className="fi-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ type: suiviT, defaut: suiviM, energie: suiviE }[d.genre]}/></div> : <div/>}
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
            <li>Quelle réaction a le plus grand défaut de masse ? Et le plus petit ?</li>
            <li>Comparez les deux fissions : les noyaux produits changent, l’énergie change-t-elle beaucoup ?</li>
            <li>Quelle masse d’uranium remplace 100 tonnes de pétrole ?</li>
            <li>Dans le Soleil, quelle réaction voit-on se produire ?</li>
          </ul>)}
          {bloc_('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}><ul style={ULS}><li>Fission : un noyau lourd se casse ; fusion : deux noyaux légers s’unissent.</li><li>Défaut de masse :{F_DM}</li><li>Énergie libérée :{F_E}</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
