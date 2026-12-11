import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Curseur, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./ab1Modele";
import { Becher, LegendeParticules, EchellePH, Predominance, SchemaBronsted, SchemaOxonium, SchemaEtalonnage, DeuxBechers, COUL, CarteBronsted, CartePH, CarteForce, CarteKe, CartePred, CarteTampon } from "./Ab1Scene";
import { Chips, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 419 — « Acides et bases en solution aqueuse » (première STL, PCM, Transformation chimique de la matière).
//  Parcours 1 « Acides, bases et pH » : Brönsted avec le schéma de Lewis, couple, espèces usuelles, pH = −log[H₃O⁺] et réciproque, dilution, étalonnage du pH-mètre.
//  Parcours 2 « Fort ou faible ? » : comparer le pH à −log C, simple ou double flèche, espèces spectatrices, autoprotolyse et Ke, pH de l'eau pure, base faible.
//  Parcours 3 « pKa, prédominance et solutions tampons » : pKa = pH d'un mélange équimolaire, prédominance, acide α-aminé, propriétés et préparation d'un tampon.
//  Capacités visées (jamais affichées) : celles de la partie « Réactions acido-basiques en solution aqueuse » du programme de PCM de 1STL (annexe 3).
//  Notions de la séquence 3 du Moodle PCM 1STL de Montpellier, sans ses situations, espèces de ses activités ni valeurs (liste interdite : claude/suivi_voieA_1STL_PCM.md).
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf, sci = M.sci;
const SIM_ID = 419, CLES = ['ab1-guide-p1', 'ab1-guide-p2', 'ab1-guide-p3'];
declarerDefis(SIM_ID, [['force', 'Acide ou base, fort ou faible ?'], ['pred', 'Quelle forme prédomine ?']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options, aide }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    {aide && <span style={{ display: 'block', fontSize: 13, fontWeight: 400, marginTop: 3 }}>{aide}</span>}
  </label>);
const E = M.espece;
const HNO3 = E('hno3'), ETH = E('ch3cooh'), CO2 = E('co2'), SOUDE = E('naoh'), CARB = E('co3');
const C_N = 2.0e-3, C_CO2 = 1.6e-3, C_COMP = 5.0e-3, C_B = 5.0e-2;
const R1 = v => Math.round(v * 10) / 10;
const PH_CO2 = R1(M.pHSolution(CO2, C_CO2)), PH_ETH = R1(M.pHSolution(ETH, C_COMP)), PH_SOUDE = R1(M.pHSolution(SOUDE, C_B)), PH_CARB = R1(M.pHSolution(CARB, C_B));
const PH_POT = 11.8;
const SER = M.ACIDES_AMINES.ser, TRIS = M.TAMPONS.find(t => t.id === 'tris');
const FORMES_SER = ['cation', 'amphion', 'anion'];
// particules d'un mélange équimolaire CO₂ dissous / HCO₃⁻ (hydrogénocarbonate de sodium : Na⁺ spectateur)
const PARTS_EQUI = (() => { const L = []; for (let i = 0; i < 10; i++) L.push(['ah', 'CO₂, H₂O'], ['a', 'HCO₃⁻'], ['sp', 'Na⁺']); return L; })();
const TABLE_USUELS = [
  ['Acides forts', 'HCl (chlorhydrique), HNO₃ (nitrique), H₂SO₄ (sulfurique)'],
  ['Acides faibles', 'H₃PO₄ (phosphorique), CH₃COOH (éthanoïque), CO₂, H₂O (dioxyde de carbone dissous), NH₄⁺ (ion ammonium)'],
  ['Bases fortes', 'NaOH (soude), KOH (potasse)'],
  ['Bases faibles', 'NH₃ (ammoniac), CO₃²⁻ (ion carbonate), PO₄³⁻ (ion phosphate)'],
];
function TableUsuels({ cache = false }) {
  return <div style={{ ...styleBoite, padding: 8 }}>
    <div style={{ fontWeight: 700, fontSize: 14.5, color: KIT.txt, marginBottom: 6 }}>Acides et bases usuels</div>
    {TABLE_USUELS.map(([t, l]) => <div key={t} style={{ display: 'grid', gridTemplateColumns: 'minmax(96px, 0.45fr) 1fr', gap: 8, padding: '5px 0', borderTop: `1px solid ${KIT.bord}`, fontSize: 14, lineHeight: 1.45 }}>
      <strong style={{ color: t.startsWith('Acide') ? '#b91c1c' : '#1d4ed8' }}>{t}</strong><span>{cache && t === 'Bases fortes' ? 'soude et potasse (formules à trouver)' : l}</span></div>)}
  </div>;
}

// ---------- exploration ----------
const CONCS = [[0.1, '0,10 mol/L'], [0.05, '0,050 mol/L'], [0.01, '0,010 mol/L'], [0.005, '0,0050 mol/L'], [0.001, '0,0010 mol/L']];
function Exploration() {
  const [id, setId] = useState('ch3cooh'), [C0, setC0] = useState(0.01), [dil, setDil] = useState(0), [touche, setTouche] = useState(false);
  const [ajout, setAjout] = useState(0), [tamp, setTamp] = useState('tris');
  const [ouv, setOuv] = useState({ sol: true, tampon: false });
  const e = E(id), C = C0 / 10 ** dil, k = M.composition(e, C), prop = M.proportionTransformee(e, C);
  const tp = M.TAMPONS.find(t => t.id === tamp), pE = M.pHApresAjout({ nmmol: ajout }), pT = M.pHApresAjout({ tampon: tp, nmmol: ajout });
  const act = f => { f(); setTouche(true); };
  return (
    <div className="ab1-ex">
      <div className="ab1-a" style={{ ...styleBoite, padding: 6 }}>
        <Becher e={e} C={C} pHaff={k.pH} />
        <LegendeParticules e={e} />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '6px 8px' }}>
          <span style={{ fontSize: 13.5, color: KIT.txt2, flex: '1 1 220px' }}>{touche ? 'Regardez le pH et les espèces dissoutes changer.' : <><span className="ab1-pulse" style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 5, background: '#ea580c', marginRight: 6 }} />Diluez la solution ou choisissez une autre espèce : le pH et les espèces dissoutes suivent.</>}</span>
          <button onClick={() => act(() => setDil(d => Math.min(4, d + 1)))} disabled={dil >= 4} style={stylePetitBouton(false, BLEU)}>Diluer 10 fois</button>
          <button onClick={() => act(() => setDil(0))} disabled={dil === 0} style={stylePetitBouton(false, '#334155')}>Solution de départ</button>
        </div>
        <EchellePH pH={k.pH} />
        {e.force === 'faible' && <Predominance pKas={[e.pKa]} formes={[e.AH, e.A]} pH={k.pH} />}
        <Chips items={[['pH', nb(k.pH, 2), '#0f172a'], ['[H₃O⁺] en mol/L', sci(k.h).replace(' × ', '×'), COUL.h], ['[HO⁻] en mol/L', sci(k.oh).replace(' × ', '×'), COUL.oh], [e.type === 'acide' ? 'acide transformé' : 'base transformée', `${prop >= 0.995 ? 'la totalité' : `${nb(prop * 100, prop < 0.1 ? 1 : 0)}${NB}%`}`, COUL.a]]} />
      </div>
      <div className="ab1-b" style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)', alignContent: 'start', alignSelf: 'start' }}>
        <Section titre={`Solution · ${e.f} · ${sci(C)}${NB}mol/L`} ouvert={ouv.sol} onBascule={() => setOuv(o => ({ ...o, sol: !o.sol }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <Choix nom="Espèce dissoute" valeur={id} onChange={v => act(() => { setId(v); setDil(0); })} options={M.ESPECES.map(x => [x.id, `${x.f} : ${x.nom} (${x.type} ${x.force})`])} />
            <Choix nom="Concentration apportée (avant dilution)" valeur={C0} onChange={v => act(() => { setC0(Number(v)); setDil(0); })} options={CONCS} />
            <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}>Réaction avec l’eau : <strong style={{ whiteSpace: 'nowrap' }}>{e.eq}</strong>{e.force === 'faible' ? <> · couple {e.c}, pKa = {nb(e.pKa, 1)}</> : null}</div>
            <div style={{ fontSize: 13, color: KIT.txt2 }}>Chaque pastille représente une petite quantité d’espèce : seules les proportions comptent. Les molécules d’eau ne sont pas dessinées.</div>
          </div>
        </Section>
        <Section titre={`Eau ou solution tampon · ${ajout > 0 ? `${ajout} mmol d’acide fort` : ajout < 0 ? `${-ajout} mmol de base forte` : 'aucun ajout'}`} ouvert={ouv.tampon} onBascule={() => setOuv(o => ({ ...o, tampon: !o.tampon }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <Choix nom="Solution tampon (0,10 mol/L, mélange équimolaire, 100 mL)" valeur={tamp} onChange={setTamp} options={M.TAMPONS.map(t => [t.id, `${t.nom} : pKa ${nb(t.pKa, 1)}`])} />
            <DeuxBechers pHeau={pE} pHtamp={pT} nomTampon="tampon" gouttes={ajout ? `${Math.abs(ajout)} mmol` : ''} />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button onClick={() => setAjout(a => Math.min(2, Math.round((a + 0.2) * 10) / 10))} style={stylePetitBouton(false, '#b91c1c')}>+ acide fort</button>
              <button onClick={() => setAjout(a => Math.max(-2, Math.round((a - 0.2) * 10) / 10))} style={stylePetitBouton(false, '#1d4ed8')}>+ base forte</button>
              <button onClick={() => setAjout(0)} style={stylePetitBouton(false, '#334155')}>Vider</button>
            </div>
            <div style={{ fontSize: 13, color: KIT.txt2 }}>Chaque clic ajoute 0,2 mmol (quelques gouttes d’une solution concentrée) dans chaque bécher.</div>
          </div>
        </Section>
      </div>
    </div>);
}

export function SimulationAb1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('ab1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE), [g3, setG3] = useEtatPersistant(CLES[2], VIDE);
  const [r, setR] = useState({ dil: 0, etal: { t7: false, t4: false }, flacon: 7, sol2: 'hno3', pHp: 5.0, pHaa: 1.0, ajout: 0, Va: 30, Vb: 70 });
  const set = (k, v) => setR(o => ({ ...o, [k]: v }));
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('force');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guides = [g1, g2, g3], setters = [setG1, setG2, setG3], guide = guides[parc - 1], setGuide = setters[parc - 1];
  const okEtal = r.etal.t7 && r.etal.t4;
  const pBasique = M.partBasique(r.pHp, CO2.pKa), okPred = r.pHp >= CO2.pKa + 1 - 1e-9;
  const pHtamp = M.pHMelangeTampon(TRIS.pKa, r.Va, r.Vb), okTamp = r.Va + r.Vb === 100 && pHtamp != null && Math.abs(pHtamp - TRIS.pKa) <= 0.1;

  const ETAPES1 = [
    { id: 'bronsted', titre: 'Acide et base selon Brönsted',
      texte: <>Selon le modèle de <strong>Brönsted</strong>, un <strong>acide</strong> est une espèce capable de <strong>céder un proton H⁺</strong>, une <strong>base</strong> une espèce capable de <strong>capter un proton H⁺</strong>. Le schéma de Lewis montre comment : l’ammoniac NH₃ possède un <strong>doublet non liant</strong> (le petit trait sur l’azote).</>,
      tache: { type: 'qcm', q: 'Dans ce schéma, quelle espèce joue le rôle de base ?', ordreFixe: true, bonne: 2,
        options: ['L’ion ammonium NH₄⁺, chargé plus', 'Le proton H⁺, qui passe d’une espèce à l’autre', 'L’ammoniac NH₃', 'L’atome d’azote, sans ses hydrogènes'],
        expl: 'NH₃ capte un proton H⁺ en mettant en commun son doublet non liant : c’est la base. NH₄⁺, qui peut céder ce proton, est l’acide.',
        indice: 'La base capte H⁺ : quelle espèce possède un doublet non liant disponible pour former une liaison avec H⁺ ?' } },
    { id: 'couple', titre: 'Un couple acide / base',
      texte: <>Un acide et la base obtenue quand il a cédé un proton forment un <strong>couple acide / base</strong>, écrit « acide / base » : NH₄⁺ / NH₃. L’eau aussi peut capter un proton : elle devient l’<strong>ion oxonium</strong> H₃O⁺.</>,
      tache: { type: 'qcm', q: 'Dans le couple H₃O⁺ / H₂O, quel est l’acide ?', ordreFixe: true, bonne: 0,
        options: ['H₃O⁺, qui peut céder un proton', 'H₂O, qui capte un proton', 'Aucun : l’eau n’est pas un acide', 'Le doublet non liant'],
        expl: 'On écrit toujours le couple dans l’ordre acide / base : H₃O⁺ peut céder un proton et redonner H₂O. Dans ce couple, l’eau joue le rôle de base.',
        indice: 'Le couple s’écrit acide / base : lequel des deux possède le proton en plus ?' } },
    { id: 'usuels', titre: 'Des acides et des bases à connaître',
      retenirTitre: 'Acide et base de Brönsted', retenir: <><CarteBronsted /><ul style={ULS}><li>Acide : cède un proton H⁺ ; base : capte un proton H⁺ (doublet non liant).</li><li>Couple écrit acide / base : NH₄⁺ / NH₃, H₃O⁺ / H₂O.</li></ul></>,
      texte: <>Le tableau rassemble les acides et les bases usuels. Leur nom et leur formule sont à connaître.</>,
      tache: { type: 'qcm', q: 'Quelle est la formule de la soude (hydroxyde de sodium) ?', ordreFixe: true, bonne: 1,
        options: ['NH₃', 'NaOH', 'Na₂CO₃', 'KOH'],
        expl: 'La soude est l’hydroxyde de sodium NaOH : dans l’eau, elle libère des ions Na⁺ et des ions hydroxyde HO⁻. KOH est la potasse, NH₃ l’ammoniac, Na₂CO₃ le carbonate de sodium.',
        indice: 'Hydroxyde = ion HO⁻ ; sodium = Na.' } },
    { id: 'ph', titre: 'Le pH',
      texte: <>Le <strong>pH</strong> d’une solution aqueuse est lié à la concentration en ions oxonium : <strong>pH = −log [H₃O⁺]</strong>, avec [H₃O⁺] en mol/L ; le pH n’a pas d’unité. Une solution d’acide nitrique (acide fort) contient [H₃O⁺] = <strong>2,0 × 10⁻³{NB}mol/L</strong>.</>,
      tache: { type: 'num', q: 'Quel est le pH de cette solution ?', unite: '', vrai: -Math.log10(C_N), tol: 0.015, affiche: v => nb(v, 1), cs: 2, carnet: 'pH de la solution d’acide nitrique',
        calcul: () => ['pH = −log [H₃O⁺] = −log (2,0 × 10⁻³)', 'pH = 2,7 (calculatrice : touche log)'],
        pieges: [[Math.log10(C_N), 'Attention au signe : pH = −log [H₃O⁺], le pH d’une solution acide est positif.', 0.02], [3, 'Le pH n’est pas simplement l’exposant : utilisez la touche log de la calculatrice.', 0.01]],
        expl: 'pH = −log (2,0 × 10⁻³) ≈ 2,7 : la solution est acide (pH inférieur à 7).', indice: 'Tapez −log(2,0×10^(−3)) à la calculatrice.' } },
    { id: 'inverse', titre: 'Du pH à la concentration',
      texte: <>Inversement, [H₃O⁺] = 10<sup>−pH</sup>. Le pH-mètre plonge dans une solution de dioxyde de carbone dissous (eau gazeuse de laboratoire) et affiche <strong>pH = {nb(PH_CO2, 1)}</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la concentration en ions oxonium [H₃O⁺] (en mol/L) ?', unite: 'mol/L', vrai: 10 ** -PH_CO2, tol: 0.05, cs: 2, carnet: '[H₃O⁺] dans l’eau gazeuse',
        calcul: () => [`[H₃O⁺] = 10^(−${nb(PH_CO2, 1)})`, `[H₃O⁺] = ${sci(10 ** -PH_CO2)} mol/L`],
        pieges: [[10 ** PH_CO2, 'Il manque le signe moins dans l’exposant : [H₃O⁺] = 10^(−pH).', 0.05], [PH_CO2 / 10, 'On ne divise pas le pH : on calcule 10 puissance (−pH).', 0.05]],
        expl: `[H₃O⁺] = 10^(−${nb(PH_CO2, 1)}) = ${sci(10 ** -PH_CO2)} mol/L.`, indice: 'Calculatrice : 10^(−pH), souvent la touche 2nde puis log.' } },
    { id: 'dilution', titre: 'Diluer une solution acide',
      texte: <>On reprend la solution d’acide nitrique (pH 2,7). Cliquez sur « Diluer 10 fois » et observez le pH. Recommencez une ou deux fois.</>,
      tache: { type: 'qcm', q: 'Que fait le pH d’une solution acide quand on la dilue ?', ordreFixe: true, bonne: 3,
        options: ['Il diminue', 'Il ne change pas', 'Il devient égal à 7 dès la première dilution', 'Il augmente et se rapproche de 7'],
        expl: 'En diluant, [H₃O⁺] diminue, donc le pH augmente. Il se rapproche de 7 sans le dépasser : une solution acide diluée reste acide.',
        indice: 'Diluer 10 fois divise [H₃O⁺] par 10 : que fait −log ?' } },
    { id: 'base', titre: 'Diluer une solution basique',
      texte: <>Une solution de potasse (base forte) a un pH de <strong>{nb(PH_POT, 1)}</strong>. On la dilue 10 fois.</>,
      tache: { type: 'qcm', q: 'Quel pH peut-on prévoir après la dilution ?', ordreFixe: true, bonne: 0,
        options: [`${nb(PH_POT - 1, 1)} : le pH diminue`, `${nb(PH_POT + 1, 1)} : le pH augmente`, '7,0 : la solution devient neutre', `${nb(PH_POT, 1)} : le pH ne change pas`],
        expl: `La dilution rapproche le pH de 7 : pour une solution basique, il diminue. Diluer 10 fois une base forte fait baisser le pH d’une unité : ${nb(PH_POT - 1, 1)}.`,
        indice: 'Une solution basique diluée reste basique, mais son pH se rapproche de 7.' } },
    { id: 'etalon', titre: 'Étalonner le pH-mètre',
      retenirTitre: 'Le pH', retenir: <><CartePH /><ul style={ULS}><li>pH = −log [H₃O⁺] et [H₃O⁺] = 10<sup>−pH</sup> (en mol/L).</li><li>Une dilution rapproche le pH de 7.</li></ul></>,
      texte: <>Avant de mesurer, on <strong>étalonne</strong> le pH-mètre avec des <strong>solutions tampons</strong> de pH connu : d’abord le tampon de pH 7 (pour corriger le décalage), puis un tampon de pH 4 (pour corriger la pente), en rinçant la sonde entre deux solutions. Faites l’étalonnage.</>,
      tache: { type: 'action', ok: okEtal, consigne: okEtal ? '✓ Étalonné : l’appareil affiche maintenant 4,00 dans le tampon de pH 4.' : !r.etal.t7 ? 'Plongez la sonde dans le tampon de pH 7 et validez.' : 'Rincez, plongez la sonde dans le tampon de pH 4 et validez.', attente: null } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      texte: <>Vous savez reconnaître un acide et une base avec un schéma de Lewis, écrire un couple, citer les acides et bases usuels, passer du pH à [H₃O⁺] et inversement, prévoir l’effet d’une dilution et étalonner un pH-mètre. Parcours suivant : « 2. Fort ou faible ? ».</>, tache: null },
  ];

  const sol2 = r.sol2 === 'hno3' ? HNO3 : ETH;
  const ETAPES2 = [
    { id: 'totale', titre: 'Un acide fort',
      texte: <>Une solution d’acide nitrique a une concentration apportée <strong>C = 5,0 × 10⁻³{NB}mol/L</strong>. Si <strong>toutes</strong> les molécules HNO₃ ont cédé leur proton à l’eau, alors [H₃O⁺] = C.</>,
      tache: { type: 'num', q: 'Dans ce cas, quel pH prévoit-on (−log C) ?', unite: '', vrai: -Math.log10(C_COMP), tol: 0.015, affiche: v => nb(v, 1), cs: 2, carnet: 'pH prévu si la réaction est totale',
        calcul: () => ['Réaction totale : [H₃O⁺] = C = 5,0 × 10⁻³ mol/L', 'pH = −log (5,0 × 10⁻³) = 2,3'],
        pieges: [[Math.log10(C_COMP), 'Attention au signe : pH = −log C.', 0.02]],
        expl: 'pH prévu = −log (5,0 × 10⁻³) ≈ 2,3. Une mesure au pH-mètre donne bien 2,3 : la réaction de l’acide nitrique avec l’eau est totale. C’est un acide fort.', indice: 'pH = −log C avec C = 5,0 × 10⁻³.' } },
    { id: 'faible', titre: 'Un acide faible',
      texte: <>Comparez avec une solution d’<strong>acide éthanoïque</strong> de <strong>même concentration</strong> (5,0 × 10⁻³{NB}mol/L) : passez d’une solution à l’autre et regardez le pH et les espèces dissoutes.</>,
      tache: { type: 'qcm', q: 'Que montre la mesure pour l’acide éthanoïque ?', ordreFixe: true, bonne: 1,
        options: ['Son pH vaut 2,3, comme l’acide nitrique : réaction totale', `Son pH, ${nb(PH_ETH, 1)}, est plus grand : réaction non totale`, 'Son pH est plus petit : il est plus acide que l’acide nitrique', 'Il ne réagit pas du tout avec l’eau : son pH vaut 7'],
        expl: `pH ${nb(PH_ETH, 1)} > 2,3 : [H₃O⁺] est bien plus petite que C. La plupart des molécules CH₃COOH restent intactes : la réaction avec l’eau n’est pas totale, l’acide éthanoïque est un acide faible.`,
        indice: 'Si la réaction était totale, on aurait pH = 2,3. Le pH mesuré est-il plus grand ou plus petit ?' } },
    { id: 'equation', titre: 'Simple ou double flèche',
      texte: <>Une réaction <strong>totale</strong> s’écrit avec une simple flèche <strong>→</strong> ; une réaction <strong>non totale</strong>, où réactifs et produits coexistent, avec une double flèche <strong>⇄</strong>.</>,
      tache: { type: 'qcm', q: 'Quelle équation modélise la réaction de l’acide éthanoïque avec l’eau ?', ordreFixe: true, bonne: 2,
        options: ['CH₃COOH + H₂O → CH₃COO⁻ + H₃O⁺', 'CH₃COOH → CH₃COO⁻ + H⁺ + H₂O', 'CH₃COOH + H₂O ⇄ CH₃COO⁻ + H₃O⁺', 'CH₃COO⁻ + H₃O⁺ → CH₃COOH'],
        expl: 'L’acide faible réagit partiellement avec l’eau : double flèche. Le proton cédé est capté par l’eau, qui devient H₃O⁺.',
        indice: 'Acide faible = réaction non totale ; l’eau capte le proton.' } },
    { id: 'spect', titre: 'Les espèces spectatrices',
      retenirTitre: 'Fort ou faible', retenir: <><CarteForce /><ul style={ULS}><li>Fort : réaction totale avec l’eau (→) ; faible : non totale (⇄).</li><li>À même concentration, le pH d’un acide faible est plus proche de 7 que celui d’un acide fort.</li></ul></>,
      texte: <>Dans une solution d’acide nitrique, on trouve des ions H₃O⁺ et des ions nitrate NO₃⁻. Une espèce présente qui ne participe pas aux réactions acide-base étudiées est dite <strong>spectatrice</strong>.</>,
      tache: { type: 'qcm', q: 'Dans une solution de soude (Na⁺ + HO⁻), quelle espèce est spectatrice ?', ordreFixe: true, bonne: 3,
        options: ['HO⁻', 'H₃O⁺', 'H₂O', 'Na⁺'],
        expl: 'Na⁺ ne cède ni ne capte de proton : il est spectateur. HO⁻ est la base forte, H₂O et H₃O⁺ interviennent dans les réactions acide-base.',
        indice: 'Quelle espèce n’a ni proton à céder, ni doublet capable de capter un proton ?' } },
    { id: 'ke', titre: 'L’autoprotolyse de l’eau',
      texte: <>Même pure, l’eau contient quelques ions : deux molécules d’eau échangent un proton, c’est l’<strong>autoprotolyse</strong> : 2 H₂O ⇄ H₃O⁺ + HO⁻. Dans toute solution aqueuse à 25{NB}°C : <strong>Ke = [H₃O⁺] × [HO⁻] = 1,0 × 10⁻¹⁴</strong> (Ke : constante d’autoprotolyse, sans unité). Dans l’eau pure, [H₃O⁺] = [HO⁻].</>,
      tache: { type: 'num', q: 'Quel est le pH de l’eau pure à 25 °C ?', unite: '', vrai: 7, tol: 0.01, affiche: v => nb(v, 1), cs: 2, carnet: 'pH de l’eau pure',
        calcul: () => ['[H₃O⁺] = [HO⁻], donc [H₃O⁺]² = Ke = 1,0 × 10⁻¹⁴', '[H₃O⁺] = 1,0 × 10⁻⁷ mol/L', 'pH = −log (1,0 × 10⁻⁷) = 7,0'],
        pieges: [[14, 'C’est −log Ke : dans l’eau pure, [H₃O⁺] est la racine carrée de Ke.', 0.01]],
        expl: '[H₃O⁺]² = 1,0 × 10⁻¹⁴, donc [H₃O⁺] = 1,0 × 10⁻⁷ mol/L et pH = 7,0 : l’eau pure est neutre à 25 °C.', indice: 'Si [H₃O⁺] = [HO⁻], alors Ke = [H₃O⁺]².' } },
    { id: 'oh', titre: 'Une base forte',
      retenirTitre: 'Autoprotolyse de l’eau', retenir: <><CarteKe /><ul style={ULS}><li>Ke = [H₃O⁺] × [HO⁻] = 1,0 × 10⁻¹⁴ à 25 °C, dans toute solution aqueuse.</li><li>Eau pure : pH = 7,0.</li></ul></>,
      texte: <>Une solution de soude de concentration apportée <strong>C = 5,0 × 10⁻²{NB}mol/L</strong> a un pH de <strong>{nb(PH_SOUDE, 1)}</strong>.</>,
      tache: { type: 'num', q: 'Quelle est la concentration en ions hydroxyde [HO⁻] (en mol/L) ?', unite: 'mol/L', vrai: M.KE / 10 ** -PH_SOUDE, tol: 0.06, cs: 2, carnet: '[HO⁻] dans la soude',
        calcul: () => [`[H₃O⁺] = 10^(−${nb(PH_SOUDE, 1)}) = ${sci(10 ** -PH_SOUDE)} mol/L`, 'frac(Ke|[H₃O⁺]) = [HO⁻]', `[HO⁻] = ${sci(M.KE / 10 ** -PH_SOUDE)} mol/L`],
        pieges: [[10 ** -PH_SOUDE, 'C’est [H₃O⁺] : utilisez Ke pour trouver [HO⁻].', 0.05]],
        expl: `[HO⁻] = ${sci(M.KE / 10 ** -PH_SOUDE)} mol/L = C : la soude a réagi totalement, c’est une base forte.`, indice: 'Calculez d’abord [H₃O⁺] = 10^(−pH), puis [HO⁻] avec Ke.' } },
    { id: 'baseFaible', titre: 'Une base faible',
      texte: <>Une solution de carbonate de sodium (ions CO₃²⁻) de <strong>même concentration</strong>, 5,0 × 10⁻²{NB}mol/L, a un pH de <strong>{nb(PH_CARB, 1)}</strong>.</>,
      tache: { type: 'qcm', q: 'Que conclure pour l’ion carbonate ?', ordreFixe: true, bonne: 1,
        options: ['C’est une base forte : son pH est supérieur à 7', 'C’est une base faible : CO₃²⁻ + H₂O ⇄ HCO₃⁻ + HO⁻', 'C’est un acide, car son pH est plus faible que celui de la soude', 'C’est une espèce spectatrice'],
        expl: `Base forte à cette concentration : pH ${nb(PH_SOUDE, 1)}. Le pH mesuré (${nb(PH_CARB, 1)}) est plus proche de 7 : [HO⁻] est bien plus petite que C, la réaction avec l’eau n’est pas totale. L’ion carbonate est une base faible.`,
        indice: 'Comparez au pH de la soude de même concentration.' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      texte: <>Vous savez reconnaître un acide ou une base fort ou faible par une mesure de pH, écrire son équation avec la bonne flèche, repérer les espèces spectatrices, écrire l’autoprotolyse de l’eau et utiliser Ke. Parcours suivant : « 3. pKa, prédominance et tampons ».</>, tache: null },
  ];

  const ETAPES3 = [
    { id: 'pka', titre: 'Le pKa d’un couple',
      texte: <>On mélange des quantités égales de dioxyde de carbone dissous (forme acide) et d’ions hydrogénocarbonate HCO₃⁻ (forme basique) du couple <strong>CO₂, H₂O / HCO₃⁻</strong> : les deux formes ont la même concentration. Le <strong>pKa</strong> d’un couple est le pH d’un tel <strong>mélange équimolaire</strong>. Le pH-mètre affiche {nb(CO2.pKa, 1)}.</>,
      tache: { type: 'num', q: 'Quel est le pKa de ce couple ?', unite: '', vrai: CO2.pKa, tol: 0.01, affiche: v => nb(v, 1), cs: 2, carnet: 'pKa du couple CO₂, H₂O / HCO₃⁻',
        calcul: () => ['Mélange équimolaire : [forme acide] = [forme basique]', `pKa = pH mesuré = ${nb(CO2.pKa, 1)}`],
        pieges: [], expl: `pKa = ${nb(CO2.pKa, 1)} : c’est le pH du mélange où les deux formes ont la même concentration.`, indice: 'Le pKa est le pH du mélange équimolaire : lisez le pH-mètre.' } },
    { id: 'predo', titre: 'Quelle forme prédomine ?',
      texte: <>Pour pH &lt; pKa, la forme acide <strong>prédomine</strong> (sa concentration est la plus grande) ; pour pH &gt; pKa, c’est la forme basique. Réglez le pH pour que les ions HCO₃⁻ soient au moins <strong>10 fois</strong> plus nombreux que le CO₂ dissous (soit environ 91 % de forme basique ou plus).</>,
      tache: { type: 'action', ok: okPred, consigne: okPred ? `✓ À pH ${nb(r.pHp, 1)}, HCO₃⁻ représente ${nb(pBasique * 100, 0)} % du couple.` : 'Déplacez le curseur du pH.', attente: okPred ? null : r.pHp > CO2.pKa ? 'HCO₃⁻ prédomine déjà, mais pas encore 10 fois plus : continuez.' : 'À ce pH, la forme acide prédomine encore ou les deux sont égales.' } },
    { id: 'predQ', titre: 'Lire un diagramme de prédominance',
      texte: <>Une solution d’ammoniac a un pH de <strong>10,5</strong>. Le couple NH₄⁺ / NH₃ a un pKa de 9,2.</>,
      tache: { type: 'qcm', q: 'Quelle forme du couple prédomine dans cette solution ?', ordreFixe: true, bonne: 2,
        options: ['NH₄⁺, car le pH est basique', 'Les deux en quantités égales', 'NH₃, car pH > pKa', 'Aucune des deux'],
        expl: 'pH = 10,5 > pKa = 9,2 : on est à droite du pKa sur le diagramme, la forme basique NH₃ prédomine.',
        indice: 'Placez 10,5 par rapport à 9,2 sur un axe de pH.' } },
    { id: 'aa', titre: 'Un acide α-aminé',
      texte: <>La <strong>sérine</strong>, un acide α-aminé, possède un groupe acide carboxylique –COOH et un groupe amine –NH₂ : elle appartient à deux couples, de pKa₁ = {nb(SER.pKa1, 1)} et pKa₂ = {nb(SER.pKa2, 1)}. Ses trois formes : H₃N⁺–CH(CH₂OH)–COOH (cation), H₃N⁺–CH(CH₂OH)–COO⁻ (amphion) et H₂N–CH(CH₂OH)–COO⁻ (anion). Déplacez le pH.</>,
      tache: { type: 'qcm', q: 'Sous quelle forme se trouve surtout la sérine dans une solution de pH 6,0 ?', ordreFixe: true, bonne: 1,
        options: ['Le cation H₃N⁺–CH(CH₂OH)–COOH', 'L’amphion H₃N⁺–CH(CH₂OH)–COO⁻', 'L’anion H₂N–CH(CH₂OH)–COO⁻', 'Les trois formes à parts égales'],
        expl: `pKa₁ = ${nb(SER.pKa1, 1)} < 6,0 < pKa₂ = ${nb(SER.pKa2, 1)} : le groupe carboxyle a cédé son proton (COO⁻), le groupe amine a gardé le sien (NH₃⁺). C’est l’amphion (ou zwitterion) qui prédomine.`,
        indice: 'Placez 6,0 sur le diagramme : entre les deux pKa, quelle forme ?' } },
    { id: 'tampon', titre: 'Une solution tampon',
      retenirTitre: 'Prédominance', retenir: <><CartePred /><ul style={ULS}><li>pKa = pH d’un mélange équimolaire des deux formes du couple.</li><li>pH &lt; pKa : forme acide ; pH &gt; pKa : forme basique.</li></ul></>,
      texte: <>À gauche, 100{NB}mL d’eau ; à droite, 100{NB}mL d’une <strong>solution tampon</strong> (mélange équimolaire TRIS-H⁺ / TRIS à 0,10{NB}mol/L, pKa {nb(TRIS.pKa, 1)}). Ajoutez quelques gouttes d’acide fort ou de base forte dans les deux béchers.</>,
      tache: { type: 'qcm', q: 'Que constatez-vous ?', ordreFixe: true, bonne: 0,
        options: ['Le tampon varie très peu, l’eau beaucoup', 'Les deux pH varient de la même façon, de plusieurs unités', 'Le pH du tampon varie beaucoup plus que celui de l’eau', 'Aucun des deux pH ne varie'],
        expl: 'Le même ajout fait varier le pH de l’eau de plusieurs unités, celui du tampon de moins de 0,2 : la forme basique du tampon consomme l’acide ajouté, la forme acide consomme la base ajoutée.',
        indice: 'Comparez les deux affichages avant et après les ajouts.' } },
    { id: 'proprietes', titre: 'Les propriétés d’un tampon',
      texte: <>Une solution tampon a un pH qui <strong>varie peu</strong> par ajout modéré d’acide ou de base, et aussi par <strong>dilution</strong> modérée.</>,
      tache: { type: 'qcm', q: 'Laquelle de ces affirmations sur une solution tampon est fausse ?', ordreFixe: true, bonne: 3,
        options: ['Son pH varie peu si on ajoute un peu d’acide ou de base', 'Son pH varie peu si on la dilue modérément avec de l’eau', 'Son pH est voisin du pKa du couple acide / base utilisé', 'Son pH ne change jamais, même avec beaucoup d’acide'],
        expl: 'Un tampon résiste à des ajouts modérés : si l’on ajoute plus d’acide qu’il n’y a de forme basique, le tampon est « débordé » et le pH chute.',
        indice: 'Un tampon contient une quantité limitée de chaque forme.' } },
    { id: 'choisir', titre: 'Choisir le couple',
      texte: <>En biochimie, on veut une solution tampon de <strong>pH 8,0</strong>. On dispose de quatre couples : acide lactique / ion lactate (pKa 3,9) ; acide éthanoïque / ion éthanoate (pKa 4,8) ; TRIS-H⁺ / TRIS (pKa 8,1) ; ion ammonium / ammoniac (pKa 9,2).</>,
      tache: { type: 'qcm', q: 'Quel couple choisir ?', ordreFixe: true, bonne: 2,
        options: ['Acide lactique / ion lactate', 'Acide éthanoïque / ion éthanoate', 'TRIS-H⁺ / TRIS', 'Ion ammonium / ammoniac'],
        expl: 'Un mélange équimolaire a un pH proche du pKa : on choisit le couple dont le pKa est le plus proche du pH voulu, TRIS (8,1).',
        indice: 'Le pH d’un tampon équimolaire est voisin du pKa du couple.' } },
    { id: 'preparer', titre: 'Préparer la solution tampon',
      texte: <>On dispose de deux solutions à 0,10{NB}mol/L : TRIS-H⁺ (forme acide) et TRIS (forme basique). Choisissez les volumes à mélanger pour obtenir <strong>100{NB}mL</strong> de tampon de pH le plus proche possible de 8,1.</>,
      tache: { type: 'action', ok: okTamp, consigne: okTamp ? `✓ pH = ${nb(pHtamp, 2)} : mélange équimolaire, pH ≈ pKa.` : 'Choisissez les deux volumes.', attente: okTamp ? null : r.Va + r.Vb !== 100 ? `Volume total : ${r.Va + r.Vb} mL au lieu de 100 mL.` : pHtamp > TRIS.pKa ? 'Trop de forme basique : le pH est au-dessus du pKa.' : 'Trop de forme acide : le pH est en dessous du pKa.' } },
    { id: 'bilan3', titre: 'Le bilan du parcours 3',
      retenirTitre: 'Solution tampon', retenir: <><CarteTampon /><ul style={ULS}><li>Tampon : pH qui varie peu par ajout modéré d’acide, de base, ou par dilution.</li><li>Préparation : acide faible + sa base conjuguée en quantités voisines, pH ≈ pKa.</li></ul></>,
      texte: <>Vous savez définir le pKa, prévoir la forme qui prédomine (y compris pour un acide α-aminé), citer les propriétés d’une solution tampon, choisir son couple et la préparer. En exploration, changez d’espèce et diluez ; en défi, reconnaissez une espèce forte ou faible et la forme qui prédomine.</>, tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2, ETAPES3][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(t === 'force' ? { ...M.tirageDefiForce(), genre: 'force', verifie: false, corr: false } : { ...M.tirageDefiPred(), genre2: 'pred', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc < 3
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défis</button></span>;

  // ---------- scènes du parcours ----------
  const b = ch => <div style={{ ...styleBoite, padding: 6 }}>{ch}</div>;
  function sceneGuide() {
    if (parc === 1) {
      if (idE === 'bronsted') return b(<SchemaBronsted />);
      if (idE === 'couple') return b(<><SchemaBronsted /><SchemaOxonium /></>);
      if (idE === 'usuels') return <TableUsuels cache />;
      if (idE === 'ph') return b(<><Becher e={HNO3} C={C_N} zoom={false} /><EchellePH /></>);
      if (idE === 'inverse') return b(<><Becher e={CO2} C={C_CO2} pHaff={PH_CO2} zoom={false} legende="eau gazeuse (CO₂ dissous)" /><EchellePH pH={PH_CO2} /></>);
      if (idE === 'dilution') { const C = C_N / 10 ** r.dil, p = M.pHSolution(HNO3, C); return b(<><Becher e={HNO3} C={C} pHaff={p} zoom={false} />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '6px 8px' }}><button onClick={() => set('dil', Math.min(3, r.dil + 1))} disabled={r.dil >= 3} style={stylePetitBouton(false, BLEU)}>Diluer 10 fois</button><button onClick={() => set('dil', 0)} disabled={!r.dil} style={stylePetitBouton(false, '#334155')}>Solution de départ</button></div>
        <EchellePH pH={p} /></>); }
      if (idE === 'base') return b(<EchellePH pH={PH_POT} label={`Échelle de pH : la solution de potasse est à ${nb(PH_POT, 1)}.`} />);
      if (idE === 'etalon') {
        const lu = r.flacon === 7 ? M.pHLu(7, r.etal) : M.pHLu(4, r.etal);
        return b(<><SchemaEtalonnage etal={r.etal} flacon={r.flacon} pHlu={lu} />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '6px 8px', justifyContent: 'center' }}>
            <button onClick={() => setR(o => ({ ...o, flacon: 7, etal: { t7: true, t4: false } }))} style={stylePetitBouton(r.etal.t7, '#15803d')}>Tampon pH 7 : valider</button>
            <button onClick={() => setR(o => ({ ...o, flacon: 4 }))} disabled={!r.etal.t7 || r.flacon === 4} style={stylePetitBouton(r.flacon === 4 && !r.etal.t4, '#0369a1')}>Plonger dans le tampon pH 4</button>
            <button onClick={() => setR(o => ({ ...o, flacon: 4, etal: { ...o.etal, t4: o.etal.t7 } }))} disabled={!r.etal.t7 || r.flacon !== 4} style={stylePetitBouton(r.etal.t4, '#15803d')}>Tampon pH 4 : valider</button>
            <button onClick={() => setR(o => ({ ...o, flacon: 7, etal: { t7: false, t4: false } }))} style={stylePetitBouton(false, '#334155')}>Recommencer</button>
          </div>
          <div style={{ fontSize: 13.5, color: KIT.txt2, margin: '0 8px 4px', textAlign: 'center' }}>{r.etal.t7 && !r.etal.t4 && r.flacon === 4 ? `Le décalage est corrigé (7,00), mais l’appareil lit ${nb(lu, 2)} dans le tampon de pH 4 : validez pour corriger la pente.` : 'Avant étalonnage, l’appareil peut afficher une valeur fausse de quelques dixièmes.'}</div></>);
      }
      return b(<><SchemaBronsted /><EchellePH /></>);
    }
    if (parc === 2) {
      if (idE === 'totale') return b(<><Becher e={HNO3} C={C_COMP} /><LegendeParticules e={HNO3} /></>);
      if (idE === 'faible') return b(<><div style={{ margin: '4px 8px' }}><Choix nom="Solution (5,0 × 10⁻³ mol/L)" valeur={r.sol2} onChange={v => set('sol2', v)} options={[['hno3', 'acide nitrique HNO₃'], ['ch3cooh', 'acide éthanoïque CH₃COOH']]} /></div>
        <Becher e={sol2} C={C_COMP} pHaff={M.pHSolution(sol2, C_COMP)} /><LegendeParticules e={sol2} /></>);
      if (idE === 'equation' || idE === 'spect') return b(<><Becher e={ETH} C={C_COMP} pHaff={PH_ETH} /><LegendeParticules e={ETH} /></>);
      if (idE === 'ke') return b(<EchellePH label="Échelle de pH de 0 à 14." />);
      if (idE === 'oh') return b(<><Becher e={SOUDE} C={C_B} pHaff={PH_SOUDE} /><LegendeParticules e={SOUDE} /></>);
      if (idE === 'baseFaible') return b(<><Becher e={CARB} C={C_B} pHaff={PH_CARB} /><LegendeParticules e={CARB} /><EchellePH pH={PH_CARB} marques={[[PH_SOUDE, 'soude']]} /></>);
      return b(<><Becher e={ETH} C={C_COMP} pHaff={PH_ETH} /><LegendeParticules e={ETH} /></>);
    }
    if (idE === 'pka') return b(<><Becher e={CO2} C={0.02} pHaff={CO2.pKa} parts={PARTS_EQUI} legende="CO₂ dissous + HCO₃⁻ à parts égales" /><LegendeParticules e={{ ...CO2, spect: 'Na⁺' }} /></>);
    if (idE === 'predo') return b(<><Predominance pKas={[CO2.pKa]} formes={['CO₂, H₂O', 'HCO₃⁻']} pH={r.pHp} />
      <div style={{ margin: '4px 8px' }}><Curseur nom="pH de la solution" valeur={r.pHp} onChange={v => set('pHp', v)} min={3} max={10} pas={0.1} decimales={1} couleur="#ea580c" /></div>
      <Chips items={[['CO₂ dissous', `${nb((1 - pBasique) * 100, 0)}${NB}%`, COUL.ah], ['HCO₃⁻', `${nb(pBasique * 100, 0)}${NB}%`, COUL.a]]} /></>);
    if (idE === 'predQ') return b(<Predominance pKas={[9.2]} formes={['NH₄⁺', 'NH₃']} />);
    if (idE === 'aa') { const f = M.formeAmine(r.pHaa, SER);
      return b(<><Predominance pKas={[SER.pKa1, SER.pKa2]} formes={['cation', 'amphion', 'anion']} pH={r.pHaa} />
        <div style={{ margin: '4px 8px' }}><Curseur nom="pH" valeur={r.pHaa} onChange={v => set('pHaa', v)} min={0.5} max={13.5} pas={0.5} decimales={1} couleur="#ea580c" /></div>
        <div style={{ textAlign: 'center', fontSize: 15, fontWeight: 700, color: KIT.txt, margin: '4px 8px 8px' }}>{f === 'egal' ? 'à un pKa : deux formes à parts égales' : f === 'cation' ? 'H₃N⁺–CH(CH₂OH)–COOH' : f === 'amphion' ? 'H₃N⁺–CH(CH₂OH)–COO⁻' : 'H₂N–CH(CH₂OH)–COO⁻'}</div></>); }
    if (idE === 'tampon' || idE === 'proprietes') return b(<><DeuxBechers pHeau={M.pHApresAjout({ nmmol: r.ajout })} pHtamp={M.pHApresAjout({ tampon: TRIS, nmmol: r.ajout })} nomTampon="tampon TRIS" />
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 8px', justifyContent: 'center' }}>
        <button onClick={() => set('ajout', Math.min(1, Math.round((r.ajout + 0.2) * 10) / 10))} style={stylePetitBouton(false, '#b91c1c')}>Quelques gouttes d’acide fort</button>
        <button onClick={() => set('ajout', Math.max(-1, Math.round((r.ajout - 0.2) * 10) / 10))} style={stylePetitBouton(false, '#1d4ed8')}>Quelques gouttes de base forte</button>
        <button onClick={() => set('ajout', 0)} style={stylePetitBouton(false, '#334155')}>Recommencer</button></div></>);
    if (idE === 'choisir') return b(<EchellePH pH={8.0} marques={M.TAMPONS.map(t => [t.pKa, nb(t.pKa, 1)])} label="Échelle de pH : le pH voulu, 8,0, et les pKa des quatre couples proposés : 3,9 ; 4,8 ; 8,1 ; 9,2." />);
    if (idE === 'preparer') return b(<>
      <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', margin: '6px 8px' }}>
        <Choix nom="Volume de TRIS-H⁺ (forme acide)" valeur={r.Va} onChange={v => set('Va', Number(v))} options={[20, 30, 40, 50, 60, 70, 80].map(v => [v, `${v} mL`])} />
        <Choix nom="Volume de TRIS (forme basique)" valeur={r.Vb} onChange={v => set('Vb', Number(v))} options={[20, 30, 40, 50, 60, 70, 80].map(v => [v, `${v} mL`])} />
      </div>
      <Chips items={[['Volume total', `${r.Va + r.Vb}${NB}mL`, '#0f172a'], ['pH du mélange', pHtamp == null ? '—' : nb(pHtamp, 2), '#ea580c']]} />
      <Predominance pKas={[TRIS.pKa]} formes={['TRIS-H⁺', 'TRIS']} pH={pHtamp} /></>);
    return b(<><DeuxBechers pHeau={M.pHApresAjout({ nmmol: 0.4 })} pHtamp={M.pHApresAjout({ tampon: TRIS, nmmol: 0.4 })} nomTampon="tampon TRIS" /></>);
  }

  // ---------- défis ----------
  const verifier = () => {
    if (defi.genre === 'force') { const dq = M.diagDefiForce(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterA(dq.ok); }
    else { const dq = M.diagDefiPred(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterB(dq.ok); }
  };
  const maj = o => setDefi(d => ({ ...d, ...o, verifie: false, corr: false }));
  const de = defi && defi.genre === 'force' ? E(defi.e) : null;
  const optPred = defi && defi.genre !== 'force' ? (defi.genre === 'aa'
    ? [['', 'choisir…'], ['cation', 'le cation (–NH₃⁺ et –COOH)'], ['amphion', 'l’amphion (–NH₃⁺ et –COO⁻)'], ['anion', 'l’anion (–NH₂ et –COO⁻)'], ['egal', 'deux formes à parts égales']]
    : [['', 'choisir…'], ['acide', `la forme acide ${E(defi.e).AH}`], ['base', `la forme basique ${E(defi.e).A}`], ['egal', 'les deux à parts égales']]) : [];
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['force', 'Fort ou faible ?'], ['pred', 'Quelle forme ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'force' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : acide ou base, fort ou faible ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Un flacon porte une étiquette effacée : on sait seulement que la concentration apportée de l’espèce dissoute est <strong>C = {sci(defi.C)}{NB}mol/L</strong> et qu’elle ne cède ou ne capte qu’un seul proton H⁺. Le pH-mètre étalonné affiche <strong>{nb(defi.pHm, 1)}</strong>.</div>
      <Choix nom="L’espèce dissoute est" valeur={defi.rep} onChange={v => maj({ rep: v })} options={[['', 'choisir…'], ['acide-fort', 'un acide fort'], ['acide-faible', 'un acide faible'], ['base-fort', 'une base forte'], ['base-faible', 'une base faible']]} />
      <IndiceDefi>Acide fort : pH = −log C. Base forte : [HO⁻] = C, donc pH = 14 + log C (avec Ke = 1,0 × 10⁻¹⁴). Une espèce faible donne un pH plus proche de 7.</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : quelle forme prédomine ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>{defi.genre === 'aa'
        ? <>La <strong>{M.ACIDES_AMINES[defi.aa].nom}</strong> (acide α-aminé, pKa₁ = {nb(M.ACIDES_AMINES[defi.aa].pKa1, 1)} et pKa₂ = {nb(M.ACIDES_AMINES[defi.aa].pKa2, 1)}) est dissoute dans une solution de <strong>pH {nb(defi.pH, 1)}</strong>.</>
        : <>Le couple <strong>{E(defi.e).c}</strong> (pKa = {nb(E(defi.e).pKa, 1)}) est présent dans une solution de <strong>pH {nb(defi.pH, 1)}</strong>.</>}</div>
      <Choix nom="Ce qui prédomine" valeur={defi.rep} onChange={v => maj({ rep: v })} options={optPred} />
      <IndiceDefi>Placez le pH sur un axe avec le ou les pKa : à gauche d’un pKa, la forme acide de ce couple prédomine ; à droite, la forme basique ; au pKa, les deux sont à parts égales.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre === 'force' ? 'force' : 'pred')} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'force'
        ? <>Espèce dissoute : <strong>{de.nom}</strong> ({de.f}), {de.type === 'acide' ? 'un acide' : 'une base'} <strong>{de.force}{de.type === 'base' && de.force === 'fort' ? 'e' : ''}</strong>. Une espèce forte de même concentration donnerait pH = {nb(de.type === 'acide' ? -Math.log10(defi.C) : 14 + Math.log10(defi.C), 1)} ; le pH mesuré est {de.force === 'fort' ? 'égal à cette valeur : réaction totale.' : 'plus proche de 7 : réaction non totale.'}</>
        : <>Réponse : <strong>{optPred.find(o => o[0] === M.bonnePred(defi))?.[1]}</strong>.</>}
    </div>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'force'
    ? <><Becher e={de} C={defi.C} pHaff={defi.pHm} zoom={false} legende="étiquette effacée" label={`Flacon d’étiquette effacée, concentration ${sci(defi.C)} mol/L, pH-mètre affichant ${nb(defi.pHm, 1)}.`} /><EchellePH pH={defi.pHm} /></>
    : <EchellePH pH={defi.pH} marques={defi.genre === 'aa' ? [[M.ACIDES_AMINES[defi.aa].pKa1, 'pKa₁'], [M.ACIDES_AMINES[defi.aa].pKa2, 'pKa₂']] : [[E(defi.e).pKa, 'pKa']]} label={`Échelle de pH : la solution est à pH ${nb(defi.pH, 1)}, avec le ou les pKa repérés.`} />);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Solutions diluées à 25{NB}°C</strong> : on confond activité et concentration (en mol/L) ; Ke = 1,0 × 10⁻¹⁴. Au-delà de 0,1 mol/L environ, le pH réel s’écarte de ces valeurs.</li>
      <li><strong>pH calculé</strong> par la conservation des charges, eau comprise (le même calcul que les logiciels de chimie) ; les relations du cours, pH = −log [H₃O⁺] et Ke = [H₃O⁺] × [HO⁻], restent exactes dans ce modèle.</li>
      <li><strong>Acides et bases forts</strong> : réaction totale avec l’eau. L’acide sulfurique cède ses deux protons. <strong>Polyacides et polybases faibles</strong> (acide phosphorique, ion carbonate, ion phosphate) : seule la première réaction avec l’eau est prise en compte.</li>
      <li><strong>Dioxyde de carbone dissous</strong> : au-delà d’environ 0,03{NB}mol/L (solubilité sous 1 bar à 25{NB}°C), il faut un flacon fermé sous pression, comme une eau gazeuse.</li>
      <li><strong>pKa</strong> : valeurs usuelles à 25{NB}°C arrondies au dixième (CH₃COOH 4,8 ; H₃PO₄ 2,1 ; CO₂, H₂O 6,4 ; NH₄⁺ 9,2 ; HCO₃⁻ 10,3 ; HPO₄²⁻ 12,4 ; TRIS-H⁺ 8,1 ; acide lactique 3,9 ; sérine 2,2 et 9,2). Les tables donnent parfois des valeurs voisines (± 0,1).</li>
      <li><strong>Particules dessinées</strong> : chaque pastille représente une petite quantité d’espèce ; seules les proportions sont respectées (arrondies, avec au moins une pastille quand une espèce est présente en petite quantité). L’eau, très majoritaire, n’est pas dessinée.</li>
      <li><strong>Prédominance</strong> : une forme « prédomine » si sa concentration est la plus grande ; elle est dix fois plus abondante que l’autre à une unité de pH du pKa. Dans le défi, un pH égal au pKa à moins de 0,05 près compte comme « parts égales ».</li>
      <li><strong>Solution tampon</strong> : 100{NB}mL, chaque forme à 0,050{NB}mol/L dans le mélange ; ajouts supposés sans changement de volume. <strong>pH-mètre</strong> : avant étalonnage, un décalage et une pente fictifs (quelques dixièmes d’erreur) ; mesures sans incertitude affichée.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Acide éthanoïque à 0,10 mol/L : quelle proportion des molécules a réagi avec l’eau ? Diluez trois fois : cette proportion augmente-t-elle ?</li>
        <li>Diluez plusieurs fois une solution de soude : le pH peut-il passer en dessous de 7 ?</li>
        <li>Comparez l’acide chlorhydrique et l’acide sulfurique à la même concentration : pourquoi le pH est-il différent ?</li>
        <li>Ion phosphate : pourquoi son pH est-il presque celui d’une base forte aux faibles concentrations ?</li>
        <li>Tampon : combien de clics d’acide faut-il pour que son pH baisse d’une unité ? Et pour l’eau ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Acide : cède H⁺ ; base : capte H⁺ (doublet non liant). Couple écrit acide / base.</li>
        <li>pH = −log [H₃O⁺] ; [H₃O⁺] = 10<sup>−pH</sup> ; une dilution rapproche le pH de 7.</li>
        <li>Fort : réaction totale avec l’eau (→) ; faible : non totale (⇄).</li>
        <li>Ke = [H₃O⁺] × [HO⁻] = 1,0 × 10⁻¹⁴ à 25 °C ; eau pure : pH = 7,0.</li>
        <li>pKa = pH du mélange équimolaire ; pH &lt; pKa : forme acide ; pH &gt; pKa : forme basique.</li>
        <li>Tampon : acide faible + base conjuguée, pH ≈ pKa, varie peu par ajouts modérés ou dilution.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim />
      <style>{`
        .ab1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .ab1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .ab1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .ab1-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .ab1-ex { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); } }
        @keyframes ab1p { 0% { opacity: .9; } 70% { opacity: .1; } 100% { opacity: .9; } }
        .ab1-pulse { animation: ab1p 1.6s ease-in-out infinite; }
        @keyframes ab1a0 { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(3px, -2px); } }
        @keyframes ab1a1 { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(-2px, 3px); } }
        @keyframes ab1a2 { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(2px, 2px); } }
        .ab1-p0 { animation: ab1a0 2.3s ease-in-out infinite; } .ab1-p1 { animation: ab1a1 1.9s ease-in-out infinite; } .ab1-p2 { animation: ab1a2 2.7s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .ab1-pulse, .ab1-p0, .ab1-p1, .ab1-p2 { animation: none; } .ab1-pulse { opacity: .5; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Acides et bases en solution aqueuse</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Des <strong>acides</strong> qui cèdent un proton, des <strong>bases</strong> qui le captent : mesurer et calculer un <strong>pH</strong>, reconnaître une espèce <strong>forte ou faible</strong>, prévoir la forme qui <strong>prédomine</strong> et préparer une <strong>solution tampon</strong>.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Acides, bases et pH'], [2, '2. Fort ou faible ?'], [3, '3. pKa, prédominance et tampons']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{guides[k - 1].etape > 0 ? ` (étape ${guides[k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`ab1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={3} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre === 'force' ? 'force' : 'pred'}`} etat={defi.genre === 'force' ? suiviA : suiviB} /></div>}</div> : null}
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
