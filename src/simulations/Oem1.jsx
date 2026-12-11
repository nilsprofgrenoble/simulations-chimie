import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE, lireNombre } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./oem1Modele";
import { SoleilTerre, SpectreEM, Bande, Courbe, Niveaux, COUL, CarteOEM, CarteSpectreEM, CarteSpectres, CartePhoton, CarteNiveaux } from "./Oem1Scene";
import { Chips, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 428 — « Lumière : spectre électromagnétique, sources et photons » (première STL, PCM, Ondes et signaux).
//  Parcours 1 « Ondes électromagnétiques et sources » : propagation dans le vide, célérité c, λ = c divisé par f, domaines du spectre et usages,
//   limites du visible, spectres continus et de raies (incandescence, lampe spectrale, laser, LED), spectre d'absorption d'une solution.
//  Parcours 2 « Photons et raies » : E = h f, conversion en eV, classement selon l'énergie du photon, niveaux d'énergie quantifiés (potassium),
//   émission et absorption, couleur d'une flamme, identification d'un élément par ses raies (données tabulées).
//  Capacités visées (jamais affichées) : partie « Ondes électromagnétiques » du programme de PCM de 1STL (annexe 3). Notions de la séquence 11 du
//  Moodle PCM 1STL de Montpellier, sans ses situations ni valeurs (liste interdite : claude/suivi_voieA_1STL_PCM.md).
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const SIM_ID = 428, CLES = ['oem1-guide-p1', 'oem1-guide-p2'];
declarerDefis(SIM_ID, [['lambda', 'Longueur d’onde et domaine'], ['photon', 'Énergie d’un photon']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </label>);
const sciT = (v, c = 3) => M.sci(v, c);
const TABLE = { borderCollapse: 'collapse', fontSize: 14, margin: '6px 0' };
const td = { border: `1px solid ${KIT.bord}`, padding: '3px 8px' };

// ---------- exploration ----------
function Exploration() {
  const [ong, setOng] = useState('spectre');
  const [lg, setLg] = useState(-6.3);
  const [lum, setLum] = useState('incand');
  const [tr, setTr] = useState('2-1'), [modeA, setModeA] = useState('emission');
  const lam = 10 ** lg, d = M.domaine(lam), f = M.C / lam, E = M.energieEV(f);
  const estSol = lum.startsWith('sol-'), src = estSol ? null : M.source(lum), sol = estSol ? M.solution(lum.slice(4)) : null;
  const [h, b] = tr.split('-').map(Number), t = M.transition(h, b);
  return (
    <div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }} role="tablist">{[['spectre', 'Spectre électromagnétique'], ['sources', 'Sources et spectres'], ['atome', 'Atome et photons']].map(([k, n]) => <button key={k} role="tab" aria-selected={ong === k} onClick={() => setOng(k)} style={stylePetitBouton(ong === k, BLEU)}>{n}</button>)}</div>
      {ong === 'spectre' && <div className="oem1-ex">
        <div style={{ ...styleBoite, padding: 6 }}>
          <SpectreEM lam={lam} />
          <Chips items={[['λ', M.lamTexte(lam), COUL.orange], ['f (Hz)', sciT(f, 2), BLEU], ['E photon (eV)', sciT(E, 2), COUL.violet], ['domaine', d.nom, '#334155']]} />
        </div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <div><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, color: KIT.txt2, fontWeight: 700 }}><span>Longueur d’onde λ</span><span style={{ color: KIT.txt }}>{M.lamTexte(lam)}</span></div>
            <input type="range" min={-12.5} max={2.5} step={0.05} value={lg} onChange={ev => setLg(parseFloat(ev.target.value))} aria-label="Longueur d’onde" aria-valuetext={M.lamTexte(lam)} style={{ width: '100%', accentColor: '#ea580c' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: KIT.txt2 }}><span>rayons gamma</span><span>ondes radio</span></div></div>
          <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.5 }}><strong>Exemples d’usage :</strong> {d.usage}.</div>
          {d.id === 'visible' && <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt }}>Couleur perçue : <span style={{ display: 'inline-block', width: 18, height: 14, verticalAlign: 'middle', background: M.couleurLam(lam * 1e9), borderRadius: 3 }} /> {M.nomCouleur(lam * 1e9)}</div>}
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Faites glisser : quand λ diminue, la fréquence f = c divisé par λ et l’énergie du photon E = h × f augmentent.</div>
        </div></div>}
      {ong === 'sources' && <div className="oem1-ex">
        <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 6 }}>
          <Bande src={src} sol={sol} titre={src ? 'spectre de la lumière émise' : 'lumière blanche après la solution'} />
          <Courbe src={src} sol={sol} />
        </div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Choix nom="Lumière étudiée" valeur={lum} onChange={setLum} options={[...M.SOURCES.map(s => [s.id, s.nom]), ...M.SOLUTIONS.map(s => [`sol-${s.id}`, `lumière blanche à travers une solution de ${s.nom}`])]} />
          <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, lineHeight: 1.5 }}>{src ? (src.type === 'continu' ? 'Spectre continu d’émission : toutes les couleurs, sans interruption.' : src.raies.length === 1 ? 'Une seule raie très fine : lumière monochromatique.' : 'Spectre de raies d’émission : quelques couleurs sur fond noir.') : `Spectre d’absorption : la solution absorbe vers ${sol.max} nm ; elle paraît ${sol.vue}.`}</div>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Comparez la lampe à incandescence et le Soleil : plus la source est chaude, plus son spectre s’enrichit en bleu.</div>
        </div></div>}
      {ong === 'atome' && <div className="oem1-ex">
        <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 6 }}>
          <Niveaux sel={[h, b]} mode={modeA} />
          <Chips items={[['ΔE (eV)', nb(t.dE, 2), BLEU], ['λ', `${nb(t.lamNm, 0)} nm`, COUL.orange], ['domaine', M.visible(t.lamNm) ? M.nomCouleur(t.lamNm) : 'infrarouge', '#334155']]} />
          <Bande raies={M.RAIES_K.filter(r => M.visible(r.lamNm)).map(r => r.lamNm)} titre="raies visibles du potassium" />
        </div>
        <div style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, alignContent: 'start', alignSelf: 'start' }}>
          <Choix nom="Transition" valeur={tr} onChange={setTr} options={M.TRANSITIONS.map(([a, c]) => [`${a}-${c}`, `entre E${'₁₂₃₄₅'[c - 1]} et E${'₁₂₃₄₅'[a - 1]}`])} />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[['emission', 'Émission (descente)'], ['absorption', 'Absorption (montée)']].map(([k, n]) => <button key={k} onClick={() => setModeA(k)} aria-pressed={modeA === k} style={stylePetitBouton(modeA === k, BLEU)}>{n}</button>)}</div>
          <div style={{ fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Le photon émis (ou absorbé) a une énergie égale à l’écart entre les deux niveaux : λ = h c divisé par ΔE. Deux transitions seulement tombent dans le visible.</div>
        </div></div>}
    </div>);
}

export function SimulationOem1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('oem1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('lambda');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guides = [g1, g2], setters = [setG1, setG2], guide = guides[parc - 1], setGuide = setters[parc - 1];

  const ETAPES1 = [
    { id: 'vide', titre: 'Une lumière qui traverse le vide',
      texte: <>Entre le Soleil et la Terre, il n’y a pratiquement pas de matière : c’est le <strong>vide</strong> de l’espace. Pourtant, la lumière du Soleil nous parvient.</>,
      tache: { type: 'qcm', q: 'Que peut-on en conclure sur la lumière ?', ordreFixe: true, bonne: 2,
        options: ['C’est une onde mécanique, comme le son', 'Elle ne se propage que dans la matière', 'Elle peut se propager même dans le vide', 'L’espace est en réalité rempli d’air'],
        expl: 'La lumière est une onde électromagnétique : contrairement au son, elle n’a pas besoin de milieu matériel et se propage aussi dans le vide.',
        indice: 'Le son pourrait-il faire ce trajet ? Pourquoi ?' } },
    { id: 'c', titre: 'La célérité de la lumière',
      texte: <>Dans le vide (et pratiquement dans l’air), toutes les ondes électromagnétiques se propagent à la même célérité : <strong>c = 3,00 × 10⁸{NB}m/s</strong>. Distance Soleil-Terre : d = 1,50 × 10¹¹{NB}m.</>,
      tache: { type: 'num', q: 'Combien de temps la lumière met-elle pour venir du Soleil (en s) ?', unite: 's', vrai: 500, tol: 0.02, cs: 3, affiche: v => String(Math.round(v)), carnet: 'durée Soleil-Terre',
        calcul: () => ['Δt = frac(d|c) = frac(1,50 × 10¹¹|3,00 × 10⁸)', 'Δt = 5,00 × 10² s (environ 8 min 20 s)'],
        pieges: [[4.5e19, 'On divise la distance par la célérité.', 0.02], [0.002, 'Fraction renversée : Δt = d divisé par c.', 0.02], [8.33, 'La durée est demandée en secondes, pas en minutes.', 0.02]],
        expl: 'Δt = 500 s, soit environ 8 minutes : on voit le Soleil tel qu’il était 8 minutes plus tôt.', indice: 'Durée = distance divisée par célérité.' } },
    { id: 'lam', titre: 'Longueur d’onde et fréquence',
      texte: <>Comme toute onde sinusoïdale, une onde électromagnétique a une période T, une fréquence f, une longueur d’onde λ et une amplitude. Dans le vide : <strong>λ = c × T = c divisé par f</strong>. Un émetteur de radio FM émet à f = 100{NB}MHz (1 MHz = 10⁶{NB}Hz).</>,
      tache: { type: 'num', q: 'Quelle est la longueur d’onde de cette onde radio (en m) ?', unite: 'm', vrai: 3, tol: 0.02, cs: 3, carnet: 'λ de la radio FM',
        calcul: () => ['f = 100 MHz = 1,00 × 10⁸ Hz', 'λ = frac(c|f) = frac(3,00 × 10⁸|1,00 × 10⁸) = 3,00 m'],
        pieges: [[3e16, 'On divise la célérité par la fréquence.', 0.02], [0.333, 'Fraction renversée : λ = c divisé par f.', 0.02], [3e6, 'Convertissez les MHz en Hz : 100 MHz = 1,00 × 10⁸ Hz.', 0.02]],
        expl: 'λ = 3,00 m : les ondes radio ont des longueurs d’onde de l’ordre du mètre ou plus.', indice: 'Convertissez f en Hz, puis λ = c divisé par f.' } },
    { id: 'domaine', titre: 'Les domaines du spectre',
      retenirTitre: 'Onde électromagnétique', retenir: <><CarteOEM /><ul style={ULS}><li>Se propage dans le vide, à c = 3,00 × 10⁸ m/s.</li><li>λ = c × T = c divisé par f.</li></ul></>,
      texte: <>Les ondes électromagnétiques sont classées selon leur longueur d’onde (ou leur fréquence) : c’est le <strong>spectre électromagnétique</strong> (ci-contre). Une box Wi-Fi émet à 2,45{NB}GHz, soit λ ≈ 12{NB}cm.</>,
      tache: { type: 'qcm', q: 'À quel domaine appartient l’onde du Wi-Fi ?', ordreFixe: true, bonne: 3,
        options: ['Aux ondes radio', 'Aux infrarouges', 'Aux rayons X', 'Aux micro-ondes'],
        expl: '12 cm se situe entre 1 mm et 1 m : domaine des micro-ondes, comme la téléphonie mobile et les radars.',
        indice: 'Convertissez 12 cm en mètres et placez-le sur l’échelle.' } },
    { id: 'visible', titre: 'Les limites du visible',
      texte: <>L’œil humain ne perçoit qu’une toute petite partie du spectre : le <strong>visible</strong>, d’environ 400{NB}nm (violet) à 800{NB}nm (rouge) ; 1 nm = 10⁻⁹{NB}m.</>,
      tache: { type: 'qcm', q: 'Laquelle de ces radiations est visible ?', ordreFixe: true, bonne: 1,
        options: ['λ = 250 nm', 'λ = 550 nm', 'λ = 1,5 µm', 'λ = 10 µm'],
        expl: '550 nm (vert) est entre 400 et 800 nm. 250 nm : ultraviolet ; 1,5 µm = 1 500 nm et 10 µm : infrarouge.',
        indice: 'Convertissez tout en nm (1 µm = 1 000 nm) et comparez à 400-800 nm.' } },
    { id: 'continu', titre: 'Le spectre d’une lampe à incandescence',
      retenirTitre: 'Spectre électromagnétique', retenir: <><CarteSpectreEM /><ul style={ULS}><li>Des rayons gamma aux ondes radio, λ augmente ; f et l’énergie diminuent.</li><li>Visible : environ 400 nm à 800 nm.</li></ul></>,
      texte: <>Un <strong>système dispersif</strong> (prisme ou réseau) sépare les radiations d’une lumière : on obtient son <strong>spectre</strong>. Ci-contre : la lumière d’une lampe à incandescence, dont le filament métallique est porté à 2 800{NB}K.</>,
      tache: { type: 'qcm', q: 'Comment décrire ce spectre ?', ordreFixe: true, bonne: 0,
        options: ['Spectre continu : un solide chaud émet', 'Spectre de raies : quelques couleurs isolées', 'Spectre d’absorption, avec des raies noires', 'Une seule raie : lumière monochromatique'],
        expl: 'Toutes les couleurs sont présentes, sans interruption : spectre continu. C’est le cas des corps chauds et denses : solides, liquides, ou gaz sous forte pression comme le Soleil (incandescence) ; plus la source est chaude, plus le spectre s’enrichit en bleu.',
        indice: 'Y a-t-il des zones noires entre les couleurs ?' } },
    { id: 'raies', titre: 'Une lampe spectrale',
      texte: <>Ci-contre : le spectre d’une <strong>lampe spectrale au cadmium</strong>, utilisée au laboratoire pour étalonner les spectroscopes. On n’y voit que quelques raies colorées sur fond noir : c’est un <strong>spectre de raies d’émission</strong>.</>,
      tache: { type: 'qcm', q: 'Que contient une lampe spectrale ?', ordreFixe: true, bonne: 2,
        options: ['Un filament de métal très chaud', 'Un liquide coloré qui filtre la lumière', 'Un gaz dont les atomes sont excités', 'Un corps dense très chaud, comme le Soleil'],
        expl: 'Dans un gaz, les atomes sont isolés : excités (décharge électrique), ils n’émettent que quelques radiations, caractéristiques de l’élément. Spectre de raies = gaz excité.',
        indice: 'Quel type de source donne un spectre continu ? Et l’autre type ?' } },
    { id: 'laser', titre: 'La lumière d’un laser',
      texte: <>Un pointeur laser vert éclaire le spectroscope : voici son spectre et la courbe d’intensité lumineuse en fonction de λ.</>,
      tache: { type: 'qcm', q: 'Que montre le spectre du laser ?', ordreFixe: true, bonne: 0,
        options: ['Une seule raie très fine : lumière monochromatique', 'Toutes les couleurs : lumière blanche, polychromatique', 'Un spectre continu centré sur le vert, très large', 'Plusieurs raies colorées, comme une lampe à gaz'],
        expl: 'Une seule radiation (532 nm) : la lumière du laser est monochromatique. Elle est aussi très directive (faisceau fin qui s’élargit très peu).',
        indice: 'Combien de radiations différentes voyez-vous ?' } },
    { id: 'led', titre: 'Une LED blanche',
      texte: <>Une LED d’éclairage paraît blanche. Ci-contre : son spectre et sa courbe d’intensité lumineuse.</>,
      tache: { type: 'qcm', q: 'Que montre la courbe d’intensité de la LED ?', ordreFixe: true, bonne: 3,
        options: ['Une seule raie bleue, monochromatique comme un laser', 'Une raie bleue et une raie jaune très fines sur fond noir', 'Surtout de l’infrarouge, avec un peu de visible', 'Un pic bleu et une large bande jaune : spectre continu'],
        expl: 'La puce émet un pic bleu étroit ; une couche luminescente en transforme une partie en une large bande jaune-verte. Le mélange paraît blanc, mais il est moins riche en rouge que la lumière du Soleil.',
        indice: 'Regardez la forme de la courbe : un ou deux maximums ? Étroits ou larges ?' } },
    { id: 'abs', titre: 'Le spectre d’absorption d’une solution',
      texte: <>On éclaire en lumière blanche une solution de colorant <strong>bleu patenté V</strong> (E131), puis on observe la lumière transmise au spectroscope : c’est un <strong>spectre d’absorption</strong>.</>,
      tache: { type: 'qcm', q: 'Quelles radiations la solution absorbe-t-elle ?', ordreFixe: true, bonne: 1,
        options: ['Le bleu, d’où sa couleur', 'L’orangé-rouge, vers 640 nm', 'Toutes, sauf le rouge', 'Aucune : elle les transmet toutes'],
        expl: 'La bande noire est vers 640 nm (orangé-rouge) : ces radiations sont absorbées. La solution transmet le reste, surtout le bleu-vert : elle paraît bleue (couleur complémentaire de celle absorbée).',
        indice: 'Où se trouve la bande sombre ? Une solution ne paraît pas de la couleur qu’elle absorbe.' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      retenirTitre: 'Spectres d’émission et d’absorption', retenir: <><CarteSpectres /><ul style={ULS}><li>Continu : corps chaud et dense (solide, liquide, Soleil) ; raies : gaz excité ; laser : une seule raie.</li><li>Absorption : bandes ou raies noires sur le spectre de la lumière blanche.</li></ul></>,
      texte: <>Vous savez qu’une onde électromagnétique se propage dans le vide à c = 3,00 × 10⁸ m/s, relier λ et f, classer les domaines, et reconnaître spectres continus, de raies et d’absorption. Parcours suivant : « 2. Photons et raies ».</>, tache: null },
  ];
  const ETAPES2 = [
    { id: 'f532', titre: 'La fréquence d’une lumière',
      texte: <>Le pointeur laser vert émet une radiation de longueur d’onde λ = 532{NB}nm = 532 × 10⁻⁹{NB}m. Célérité : c = 3,00 × 10⁸{NB}m/s ; f = c divisé par λ.</>,
      tache: { type: 'num', q: 'Quelle est la fréquence de cette radiation (en Hz) ?', unite: 'Hz', vrai: 5.639e14, tol: 0.02, cs: 3, affiche: v => sciT(v, 3), carnet: 'fréquence f du laser vert',
        calcul: () => ['λ = 532 × 10⁻⁹ m', 'f = frac(c|λ) = frac(3,00 × 10⁸|532 × 10⁻⁹) = 5,64 × 10¹⁴ Hz'],
        pieges: [[159.6, 'On divise c par λ (on ne multiplie pas).', 0.02], [5.639e5, 'Convertissez λ en mètres : 532 nm = 532 × 10⁻⁹ m.', 0.02], [1.773e-15, 'Fraction renversée : f = c divisé par λ.', 0.02]],
        expl: 'f ≈ 5,64 × 10¹⁴ Hz : la lumière visible oscille plusieurs centaines de milliers de milliards de fois par seconde.', indice: 'f = c divisé par λ, avec λ en mètres.' } },
    { id: 'EJ', titre: 'L’énergie d’un photon',
      texte: <>La lumière est aussi un flux de <strong>photons</strong>, grains d’énergie indivisibles. Énergie d’un photon (relation de Planck-Einstein) : <strong>E = h × f</strong>, avec h = 6,63 × 10⁻³⁴{NB}J·s (constante de Planck). Pour le laser vert : f = 5,64 × 10¹⁴{NB}Hz.</>,
      tache: { type: 'num', q: 'Quelle est l’énergie d’un photon du laser vert (en J) ?', unite: 'J', vrai: 3.739e-19, tol: 0.02, cs: 3, affiche: v => sciT(v, 3), carnet: 'énergie E du photon (J)',
        calcul: () => ['E = h × f = 6,63 × 10⁻³⁴ × 5,64 × 10¹⁴', 'E = 3,74 × 10⁻¹⁹ J'],
        pieges: [[1.176e-48, 'On multiplie h par f.', 0.02], [8.51e47, 'E = h × f : on multiplie, on ne divise pas.', 0.02]],
        expl: 'E ≈ 3,74 × 10⁻¹⁹ J : l’énergie d’un seul photon est minuscule.', indice: 'E = h × f.' } },
    { id: 'eV', titre: 'L’électronvolt',
      texte: <>Ces énergies sont si petites qu’on utilise souvent l’<strong>électronvolt</strong> : 1{NB}eV = 1,60 × 10⁻¹⁹{NB}J. Énergie du photon vert : E = 3,74 × 10⁻¹⁹{NB}J.</>,
      tache: { type: 'num', q: 'Quelle est cette énergie en eV ?', unite: 'eV', vrai: 2.34, tol: 0.02, cs: 3, carnet: 'énergie E du photon (eV)',
        calcul: () => ['E = frac(3,74 × 10⁻¹⁹|1,60 × 10⁻¹⁹)', 'E = 2,34 eV'],
        pieges: [[5.98e-38, 'Pour passer des joules aux eV, on divise par 1,60 × 10⁻¹⁹.', 0.02], [3.74e-19, 'C’est la valeur en joules : divisez par 1,60 × 10⁻¹⁹.', 0.02], [0.428, 'Fraction renversée : on divise l’énergie en J par 1,60 × 10⁻¹⁹.', 0.02]],
        expl: 'E ≈ 2,34 eV : les photons visibles ont des énergies de 1,5 à 3 eV environ.', indice: 'E (eV) = E (J) divisée par 1,60 × 10⁻¹⁹.' } },
    { id: 'classer', titre: 'Classer selon l’énergie du photon',
      retenirTitre: 'Le photon', retenir: <><CartePhoton /><ul style={ULS}><li>E = h × f : plus la fréquence est grande, plus le photon est énergétique.</li><li>1 eV = 1,60 × 10⁻¹⁹ J.</li></ul></>,
      texte: <>E = h × f : l’énergie du photon est proportionnelle à la fréquence de l’onde.</>,
      tache: { type: 'qcm', q: 'Quel photon transporte le plus d’énergie ?', ordreFixe: true, bonne: 3,
        options: ['Celui d’une onde radio FM', 'Celui d’un rayonnement infrarouge', 'Celui d’une lumière visible rouge', 'Celui d’un rayon X'],
        expl: 'Les rayons X ont la plus grande fréquence (la plus petite λ) : leurs photons sont les plus énergétiques, assez pour abîmer les cellules, d’où les précautions en radiologie.',
        indice: 'Repérez sur le spectre le domaine de plus grande fréquence.' } },
    { id: 'niveaux', titre: 'Des énergies bien précises',
      texte: <>Ci-contre, les <strong>niveaux d’énergie</strong> de l’atome de potassium (valeurs de tables). L’état de plus basse énergie est l’<strong>état fondamental</strong> (E₁, pris à 0{NB}eV) ; les autres sont des états <strong>excités</strong>. L’énergie d’un atome est <strong>quantifiée</strong> (idée introduite par Bohr en 1913).</>,
      tache: { type: 'qcm', q: 'Un atome de potassium peut-il avoir une énergie de 2,00 eV ?', ordreFixe: true, bonne: 1,
        options: ['Oui, toute valeur entre 0 et 3,06 eV est permise', 'Non : son énergie est quantifiée', 'Oui, à condition de le chauffer assez fort', 'Non : un atome n’a jamais d’énergie'],
        expl: 'Seules les énergies des niveaux (0 ; 1,61 ; 2,61 ; 2,67 ; 3,06 eV…) sont possibles : 2,00 eV n’en fait pas partie.',
        indice: 'Cherchez 2,00 eV parmi les niveaux du diagramme.' } },
    { id: 'emis', titre: 'Émettre un photon',
      texte: <>Un atome excité au niveau E₂ = 1,61{NB}eV redescend au niveau fondamental E₁ = 0{NB}eV : il <strong>émet un photon</strong> d’énergie ΔE = E₂ − E₁. Longueur d’onde : <strong>λ = h c divisé par ΔE</strong>, avec ΔE en joules (1{NB}eV = 1,60 × 10⁻¹⁹{NB}J).</>,
      tache: { type: 'num', q: 'Quelle est la longueur d’onde du photon émis (en nm) ?', unite: 'nm', vrai: 772, tol: 0.02, cs: 3, affiche: v => String(Math.round(v)), carnet: 'λ de la raie E₂ → E₁',
        calcul: () => ['ΔE = 1,61 eV = 1,61 × 1,60 × 10⁻¹⁹ = 2,58 × 10⁻¹⁹ J', 'λ = frac(h c|ΔE) = frac(6,63 × 10⁻³⁴ × 3,00 × 10⁸|2,58 × 10⁻¹⁹) = 7,72 × 10⁻⁷ m', 'λ ≈ 772 nm'],
        pieges: [[7.72e-7, 'Le résultat est demandé en nanomètres : 1 m = 10⁹ nm.', 0.02], [1.235e-16, 'Convertissez ΔE en joules avant de calculer λ.', 0.02], [1.295e6, 'Fraction renversée : λ = h c divisé par ΔE.', 0.03]],
        expl: 'λ ≈ 772 nm : rouge sombre, tout au bord du visible.', indice: 'ΔE en J (× 1,60 × 10⁻¹⁹), puis λ = h c divisé par ΔE, puis conversion en nm.' } },
    { id: 'violet', titre: 'Une deuxième raie',
      texte: <>Autre transition : du niveau E₅ = 3,06{NB}eV au fondamental E₁ = 0{NB}eV. Rappel : la transition E₂ → E₁ (1,61{NB}eV) donne une raie à 772{NB}nm.</>,
      tache: { type: 'num', q: 'Quelle est la longueur d’onde de cette raie (en nm) ?', unite: 'nm', vrai: 406, tol: 0.02, cs: 3, affiche: v => String(Math.round(v)), carnet: 'λ de la raie E₅ → E₁',
        calcul: () => ['ΔE = 3,06 eV = 3,06 × 1,60 × 10⁻¹⁹ = 4,90 × 10⁻¹⁹ J', 'λ = frac(h c|ΔE) = 4,06 × 10⁻⁷ m ≈ 406 nm'],
        pieges: [[4.06e-7, 'Le résultat est demandé en nanomètres.', 0.02], [772, 'C’est la raie de la transition E₂ → E₁ : utilisez ΔE = 3,06 eV.', 0.02], [857, 'L’écart utile est E₅ − E₁ = 3,06 eV (pas E₅ − E₂).', 0.02]],
        expl: 'λ ≈ 406 nm : violet. Plus ΔE est grand, plus λ est petite.', indice: 'Même méthode qu’à l’étape précédente avec ΔE = 3,06 eV.' } },
    { id: 'flamme', titre: 'La couleur d’une flamme',
      texte: <>Les autres transitions du potassium (entre niveaux excités) donnent des raies dans l’infrarouge, invisibles. On jette une pincée d’un sel de potassium dans la flamme d’un bec Bunsen : les atomes excités émettent les deux raies visibles (ci-contre).</>,
      tache: { type: 'qcm', q: 'De quelle couleur la flamme paraît-elle ?', ordreFixe: true, bonne: 2,
        options: ['Jaune orangé, comme une lampe de rue', 'Blanche : toutes les couleurs à la fois', 'Lilas (violet et rouge mêlés)', 'Vert vif, comme avec du cuivre'],
        expl: 'Violet (406 nm) et rouge sombre (772 nm) se mélangent : la flamme du potassium est lilas. C’est le principe des « tests de flamme » et des couleurs des feux d’artifice.',
        indice: 'Quelles couleurs ont les deux raies visibles ?' } },
    { id: 'absK', titre: 'Absorber un photon',
      texte: <>On éclaire en lumière blanche de la vapeur de potassium dont les atomes sont dans l’état fondamental. Un atome n’absorbe un photon que si son énergie est exactement égale à l’écart entre deux niveaux : il monte alors au niveau supérieur.</>,
      tache: { type: 'qcm', q: 'Où le spectre de la lumière transmise présente-t-il des raies noires (visible) ?', ordreFixe: true, bonne: 0,
        options: ['À 406 et 772 nm, comme en émission', 'Partout sauf à 406 nm et à 772 nm', 'Seulement dans l’infrarouge, vers 1 240 nm', 'Nulle part : un gaz n’absorbe pas la lumière'],
        expl: 'Depuis le fondamental, les atomes absorbent les photons de 1,61 eV (772 nm) et 3,06 eV (406 nm) : raies noires aux mêmes longueurs d’onde que les raies d’émission. Spectres d’émission et d’absorption d’un même gaz sont complémentaires.',
        indice: 'L’absorption fait l’inverse de l’émission, entre les mêmes niveaux.' } },
    { id: 'identifier', titre: 'Identifier un élément',
      texte: <>Une flamme rouge, de composition inconnue, donne deux raies visibles : 610{NB}nm et 671{NB}nm (ci-contre). Données tabulées (raies visibles principales, en nm) :
        <table style={TABLE}><tbody>{M.ELEMENTS.filter(e => e.id !== 'cd' && e.id !== 'k').map(e => <tr key={e.id}><td style={td}>{e.nom}</td><td style={td}>{e.raies.join(' ; ')}</td></tr>)}</tbody></table></>,
      tache: { type: 'qcm', q: 'Quel élément contient la flamme ?', ordreFixe: true, bonne: 1,
        options: ['Le calcium', 'Le lithium', 'Le cuivre', 'Le potassium'],
        expl: 'Les raies 610 nm et 671 nm sont celles du lithium. Chaque élément a ses raies, comme une empreinte : c’est ainsi qu’on analyse la composition des étoiles.',
        indice: 'Cherchez la ligne du tableau qui contient les deux longueurs d’onde.' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Niveaux d’énergie', retenir: <><CarteNiveaux /><ul style={ULS}><li>Énergie de l’atome quantifiée ; photon émis ou absorbé : E photon = ΔE.</li><li>λ = h c divisé par ΔE ; raies d’émission et d’absorption aux mêmes λ.</li></ul></>,
      texte: <>Vous savez calculer la fréquence et l’énergie d’un photon (en J et en eV), classer les ondes selon cette énergie, interpréter une raie par une transition entre niveaux et identifier un élément par ses raies. En défi : longueurs d’onde et énergies de photons.</>, tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(() => (t === 'lambda' ? { genre: 'lambda', ...M.tirageLambdaEM(), verifie: false, corr: false } : { genre: 'photon', ...M.tiragePhoton(), verifie: false, corr: false }));
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc < 2
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défis</button></span>;

  // ---------- scènes du parcours ----------
  const b = ch => <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 6 }}>{ch}</div>;
  const LASER = M.source('laser'), INC = M.source('incand'), LED = M.source('led'), CD = M.source('cadmium'), BLEUP = M.solution('bleu');
  function sceneGuide() {
    if (parc === 1) {
      if (idE === 'vide') return b(<SoleilTerre />);
      if (idE === 'c') return b(<SoleilTerre d />);
      if (idE === 'lam' || idE === 'domaine' || idE === 'visible') return b(<SpectreEM />);
      if (idE === 'continu') return b(<><Bande src={INC} titre="spectre de la lampe à incandescence" /><Courbe src={INC} /></>);
      if (idE === 'raies') return b(<Bande src={CD} titre="spectre de la lampe spectrale au cadmium" />);
      if (idE === 'laser') return b(<><Bande src={LASER} titre="spectre du pointeur laser vert" /><Courbe src={LASER} label="Courbe d’intensité du laser vert : un seul pic très étroit." /></>);
      if (idE === 'led') return b(<><Bande src={LED} titre="spectre de la LED blanche" /><Courbe src={LED} label="Courbe d’intensité de la LED blanche en fonction de la longueur d’onde." /></>);
      return b(<><Bande sol={BLEUP} titre="lumière blanche après la solution bleue" /><Courbe sol={BLEUP} label="Lumière transmise par la solution de bleu patenté en fonction de la longueur d’onde." /></>);
    }
    if (idE === 'f532' || idE === 'EJ' || idE === 'eV') return b(<Bande src={LASER} titre="spectre du pointeur laser vert" />);
    if (idE === 'classer') return b(<SpectreEM />);
    if (idE === 'niveaux') return b(<Niveaux />);
    if (idE === 'emis') return b(<Niveaux sel={[2, 1]} mode="emission" />);
    if (idE === 'violet') return b(<Niveaux sel={[5, 1]} mode="emission" />);
    if (idE === 'flamme') return b(<Bande raies={[406, 772]} titre="raies visibles du potassium" label="Deux raies sur fond noir : une violette vers 406 nm et une rouge sombre vers 772 nm." />);
    if (idE === 'absK') return b(<Niveaux sel={[5, 1]} mode="absorption" label="Niveaux d’énergie du potassium ; un atome dans l’état fondamental absorbe un photon et monte à un niveau excité." />);
    if (idE === 'identifier') return b(<Bande raies={[610, 671]} titre="spectre de la flamme inconnue" label="Deux raies sur fond noir, vers 610 nm (orangé) et 671 nm (rouge)." />);
    return b(<Niveaux sel={[2, 1]} mode="emission" />);
  }

  // ---------- défis ----------
  const verifier = () => {
    const dq = defi.genre === 'lambda' ? M.diagLambdaEM(defi, lireNombre(defi.rep)) : M.diagPhoton(defi, lireNombre(defi.rep));
    setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); (defi.genre === 'lambda' ? noterA : noterB)(dq.ok);
  };
  const maj = o => setDefi(d => ({ ...d, ...o, verifie: false, corr: false }));
  const unite = defi && (defi.genre === 'lambda' ? 'm' : 'eV');
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['lambda', 'Longueur d’onde et domaine'], ['photon', 'Énergie d’un photon']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />{defi.genre === 'lambda' ? 'Défi : longueur d’onde et domaine' : 'Défi : énergie d’un photon'}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>{defi.genre === 'lambda'
      ? <>{defi.ctx.charAt(0).toUpperCase() + defi.ctx.slice(1)} émet une onde électromagnétique de fréquence <strong>f = {defi.t}</strong>. Quelle est sa longueur d’onde dans l’air ? À quel domaine du spectre appartient-elle ? (c = 3,00 × 10⁸{NB}m/s ; réponse en m, avec 2 chiffres significatifs, par exemple 3,0e-7.)</>
      : <>Une radiation a une longueur d’onde <strong>λ = {defi.lamNm}{NB}nm</strong> dans le vide. Quelle est l’énergie d’un de ses photons, en eV ? (h = 6,63 × 10⁻³⁴{NB}J·s ; c = 3,00 × 10⁸{NB}m/s ; 1{NB}eV = 1,60 × 10⁻¹⁹{NB}J ; 2 ou 3 chiffres significatifs.)</>}</div>
    <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700 }}>{defi.genre === 'lambda' ? 'λ :' : 'Réponse :'} <input value={defi.rep} onChange={ev => maj({ rep: ev.target.value })} inputMode="decimal" aria-label={`Réponse en ${unite}`} style={{ ...sel, width: 130 }} /> {unite}</label>
    {defi.genre === 'lambda' && <label style={{ ...lbl, display: 'flex', gap: 8, alignItems: 'center', fontWeight: 700, marginTop: 6 }}>Domaine : <select value={defi.repDom || ''} onChange={ev => maj({ repDom: ev.target.value })} style={{ ...sel, minHeight: 42 }}><option value="">choisir…</option>{M.DOMAINES.map(d => <option key={d.id} value={d.id}>{d.nom}</option>)}</select></label>}
    <IndiceDefi>{defi.genre === 'lambda' ? 'λ = c divisé par f, avec f en Hz (1 MHz = 10⁶ Hz ; 1 GHz = 10⁹ Hz). Écrivez par exemple 1,2e-6 pour 1,2 × 10⁻⁶.' : 'f = c divisé par λ (λ en m), E = h × f en J, puis division par 1,60 × 10⁻¹⁹ pour l’avoir en eV.'}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'lambda'
        ? <>λ = 3,00 × 10⁸ divisé par {defi.t.replace(' MHz', ' × 10⁶').replace(' GHz', ' × 10⁹').replace(' Hz', '')} = <strong>{sciT(M.attenduLambdaEM(defi), 2)}{NB}m</strong> : domaine {M.domaine(M.attenduLambdaEM(defi)).nom}.</>
        : <>f = 3,00 × 10⁸ divisé par ({defi.lamNm} × 10⁻⁹) = {sciT(M.C / (defi.lamNm * 1e-9), 3)}{NB}Hz ; E = h × f = {sciT(M.attenduPhoton(defi) * M.EV, 3)}{NB}J = <strong>{nb(M.attenduPhoton(defi), 2)}{NB}eV</strong>.</>}
    </div>}
  </div>);
  const sceneDefi = defi && <SpectreEM label="Spectre des ondes électromagnétiques, des rayons gamma aux ondes radio." />;

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Constantes</strong> : c = 3,00 × 10⁸{NB}m/s (vide, pratiquement aussi dans l’air), h = 6,63 × 10⁻³⁴{NB}J·s, 1{NB}eV = 1,60 × 10⁻¹⁹{NB}J. Résultats à 3 chiffres significatifs.</li>
      <li><strong>Limites des domaines</strong> : conventionnelles (elles varient d’un ouvrage à l’autre) ; visible d’environ 400 à 800{NB}nm.</li>
      <li><strong>Spectres des sources et des colorants</strong> : formes simplifiées (incandescence par la loi du corps noir ; LED, bandes d’absorption) ; les couleurs affichées par l’écran sont approximatives. Le Soleil est représenté par un corps noir à 5 800 K, sans ses raies d’absorption (raies de Fraunhofer).</li>
      <li><strong>Potassium</strong> : niveaux arrondis à 0,01 eV ; seules les transitions réellement observées sont proposées (les autres sont très improbables, hors programme). Raies réelles (tables) : rouge 766,5 et 769,9 nm, violette 404,4 et 404,7 nm ; le calcul avec les constantes et les niveaux arrondis donne 772 nm et 406 nm.</li>
      <li><strong>Raies des éléments</strong> : valeurs principales de tables, arrondies au nm.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>À partir de quelle longueur d’onde l’énergie d’un photon dépasse-t-elle 3 eV ? Dans quel domaine est-on ?</li>
        <li>Comparez la LED blanche et le Soleil : quelle source contient le plus de rouge ?</li>
        <li>Quelle transition du potassium donne le photon le moins énergétique ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Onde électromagnétique : se propage dans le vide à c = 3,00 × 10⁸ m/s ; λ = c divisé par f.</li>
        <li>Spectre continu : corps chaud et dense (solide, liquide, Soleil) ; spectre de raies : gaz excité ; laser : monochromatique.</li>
        <li>Photon : E = h × f ; énergie atomique quantifiée, E photon = ΔE.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim />
      <style>{`
        .oem1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .oem1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .oem1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .oem1-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .oem1-ex { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
        .oem1-onde { stroke-dasharray: 10 6; animation: oem1-defile 1.2s linear infinite; }
        @keyframes oem1-defile { to { stroke-dashoffset: -32; } }
        @media (prefers-reduced-motion: reduce) { .oem1-onde { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Lumière : spectre électromagnétique, sources et photons</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Classer les <strong>ondes électromagnétiques</strong>, reconnaître les <strong>spectres</strong> des sources de lumière, calculer l’énergie d’un <strong>photon</strong> et interpréter les <strong>raies</strong> d’un atome.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Ondes électromagnétiques et sources'], [2, '2. Photons et raies']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{guides[k - 1].etape > 0 ? ` (étape ${guides[k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`oem1-l1${(enGuide && sceneGuide()) || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'lambda' ? suiviA : suiviB} /></div>}</div> : null}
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
