import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, Curseur, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./couleur1Modele";
import { GrapheCones, Barres, Ecran, SceneObjet, Soustractive, SceneColorant, Fruits, CarteCones, CarteAdditive, CarteObjet, CarteSoustractive } from "./Couleur1Scene";

// ====================================================
// SIM 417 — « Voir les couleurs : cônes, synthèses additive et soustractive » (première STL, SPCL, Image : image, couleur et vision).
//  Parcours 1 « L'œil et la couleur » : bâtonnets et cônes, courbes de sensibilité, stimulation des cônes, synthèse additive, écran RVB, composantes (R, V, B),
//  couleur non spectrale (magenta), daltonisme.
//  Parcours 2 « La couleur des objets » : objet éclairé (absorbe, diffuse), éclairage coloré, filtres, lumière colorée, encres (synthèse soustractive), mélange de peintures,
//  colorant et spectre d'absorption, synthèse additive ou soustractive (écrans, impression, pointillisme).
//  Capacités visées (jamais affichées) : rôle des deux types de cellules ; courbes de sensibilité, vision des couleurs et daltonisme ; synthèse additive et modèle RVB ;
//  composantes (R, V, B) d'une couleur ; couleur perçue d'un objet en lumière blanche ; imprimante et procédé pictural ; procédés additifs ou soustractifs ; filtres ;
//  objet éclairé par une lumière colorée. Notions reprises du Moodle SPCL « Image » 1re, séquence 4, sans ses situations (liste interdite : claude/plan_1STL_image.md).
// ====================================================
const BLEU = '#0369a1', NB = M.NB, B = M.B;
const SIM_ID = 417, CLE_P1 = 'coul1-guide-p1', CLE_P2 = 'coul1-guide-p2';
declarerDefis(SIM_ID, [['rvb', 'Trouver les composantes (R, V, B) d’une couleur'], ['objet', 'Prévoir la couleur perçue d’un objet']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options, aide }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    {aide && <span style={{ display: 'block', fontSize: 13, fontWeight: 400, marginTop: 3 }}>{aide}</span>}
  </label>);
const Coche = ({ nom, v, set, c }) => <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 15, fontWeight: 700, color: KIT.txt, minHeight: 40, marginRight: 14 }}><input type="checkbox" checked={v} onChange={ev => set(ev.target.checked)} style={{ width: 22, height: 22, accentColor: c }}/>{nom}</label>;
const repSpectre = (s, sans) => M.repartition(M.stimSpectre(s), sans);
const OPT_LUM = B.LUMIERES.map(l => [l.id, l.nom]);
const OPT_OBJ = B.OBJETS.map(o => [o.id, o.nom]);
const OPT_FILTRE = [['aucun', 'aucun filtre'], ...B.VERRES.filter(v => v.id !== 'verre-incolore').map(v => [v.id, v.nom])];
const OPT_VISION = [['', 'œil sans défaut'], ['M', 'deutéranopie (pas de cônes M)'], ['L', 'protanopie (pas de cônes L)'], ['S', 'tritanopie (pas de cônes S)']];
const filtreDe = id => (id === 'aucun' ? null : B.verre(id));
const combine = (a, b) => (a && b ? { id: 'deux', nom: `${a.nom} et ${b.nom}`, court: '2 filtres', v: B.traverse(a.v, b.v) } : a || b);
const RVB3 = (r, v, b) => <div style={{ margin: '4px 8px', display: 'grid', gap: 2 }}>
  {[['Lumière rouge (R)', r[0], r[1], '#dc2626'], ['Lumière verte (V)', v[0], v[1], '#16a34a'], ['Lumière bleue (B)', b[0], b[1], '#2563eb']].map(([n, val, set, c]) => <Curseur key={n} nom={n} valeur={val} onChange={set} min={0} max={100} pas={5} unite={`${NB}%`} decimales={0} couleur={c}/>)}
</div>;

// ---------- exploration ----------
function Exploration() {
  const [mode, setModeL] = useState('mono'), [lam, setLam] = useState(580), [r, setR] = useState(100), [v, setV] = useState(100), [b, setB] = useState(0), [sans, setSans] = useState('');
  const [lum, setLum] = useState('blanche'), [f1, setF1] = useState('aucun'), [obj, setObj] = useState('tomate');
  const [c, setC] = useState(true), [m, setM] = useState(false), [j, setJ] = useState(true), [centre, setCentre] = useState(530);
  const [ouv, setOuv] = useState({ lum: true, obj: true, encres: false, colorant: false, dalt: false });
  const bas = k => () => setOuv(o => ({ ...o, [k]: !o[k] }));
  const sp = mode === 'mono' ? M.lumMono(lam) : M.lumRVB(r / 100, v / 100, b / 100), rep = repSpectre(sp, sans || null);
  const coul = mode === 'mono' ? M.cssMono(lam) : M.cssRVB(r / 100, v / 100, b / 100);
  const marques = mode === 'mono' ? [{ lam }] : [['R', r], ['V', v], ['B', b]].filter(([, x]) => x > 0).map(([k]) => ({ lam: M.LUMINOPHORES[k] }));
  return (
    <div style={{ display: 'grid', gap: 10, maxWidth: 980, margin: '0 auto' }}>
      <div style={styleBoite}><Section titre={`Lumière reçue par l’œil · ${mode === 'mono' ? `monochromatique ${lam} nm` : `écran (R, V, B) = (${r} ; ${v} ; ${b}) %`}${sans ? ' · œil daltonien' : ''}`} ouvert={ouv.lum} onBascule={bas('lum')}>
        <div className="c1-ex">
          <div style={{ display: 'grid', gap: 8 }}>
            <GrapheCones marques={marques} sans={sans || null} valeurs={mode === 'mono'}/>
            <Barres rep={rep} couleur={sans ? M.vuPar(rgbHex(coul), sans) : coul} sans={sans || null} percu={sans ? 'couleur vue (simulée)' : 'couleur perçue'}/>
          </div>
          <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
            <Choix nom="Lumière" valeur={mode} onChange={setModeL} options={[['mono', 'une seule longueur d’onde (monochromatique)'], ['rvb', 'les trois lumières d’un écran (R, V, B)']]}/>
            {mode === 'mono' ? <Curseur nom="Longueur d’onde λ" valeur={lam} onChange={setLam} min={400} max={700} pas={5} unite={`${NB}nm`} decimales={0} couleur="#7c3aed"/> : <>{RVB3([r, setR], [v, setV], [b, setB])}<Ecran r={r / 100} v={v / 100} b={b / 100}/></>}
            <Choix nom="Vision" valeur={sans} onChange={setSans} options={OPT_VISION} aide="Un œil daltonien n’a que deux types de cônes."/>
          </div>
        </div>
      </Section></div>
      <div style={styleBoite}><Section titre={`Objets, éclairage et filtres · ${B.lumiere(lum).nom} · ${B.objet(obj).court}`} ouvert={ouv.obj} onBascule={bas('obj')}>
        <div className="c1-ex">
          <SceneObjet lum={B.lumiere(lum).v} filtre={filtreDe(f1)} obj={B.objet(obj)}/>
          <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
            <Choix nom="Lampe" valeur={lum} onChange={setLum} options={OPT_LUM}/>
            <Choix nom="Filtre devant la lampe" valeur={f1} onChange={setF1} options={OPT_FILTRE}/>
            <Choix nom="Objet" valeur={obj} onChange={setObj} options={OPT_OBJ}/>
            <div style={{ fontSize: 13.5, color: KIT.txt2 }}>{B.phrase(filtreDe(f1) ? B.traverse(B.lumiere(lum).v, filtreDe(f1).v) : B.lumiere(lum).v, B.objet(obj).v, false)}</div>
          </div>
        </div>
      </Section></div>
      <div style={styleBoite}><Section titre="Encres superposées (synthèse soustractive)" ouvert={ouv.encres} onBascule={bas('encres')}>
        <div><Coche nom="cyan" v={c} set={setC} c="#06b6d4"/><Coche nom="magenta" v={m} set={setM} c="#d946ef"/><Coche nom="jaune" v={j} set={setJ} c="#eab308"/></div>
        <Soustractive c={c} m={m} j={j}/>
      </Section></div>
      <div style={styleBoite}><Section titre={`Colorant en solution · absorbe vers ${centre} nm`} ouvert={ouv.colorant} onBascule={bas('colorant')}>
        <Curseur nom="Longueur d’onde la plus absorbée" valeur={centre} onChange={setCentre} min={430} max={640} pas={10} unite={`${NB}nm`} decimales={0} couleur="#7c3aed"/>
        <SceneColorant centre={centre}/>
      </Section></div>
      <div style={styleBoite}><Section titre={`Daltonisme · ${OPT_VISION.find(o => o[0] === sans)[1]}`} ouvert={ouv.dalt} onBascule={bas('dalt')}>
        <Choix nom="Vision" valeur={sans} onChange={setSans} options={OPT_VISION}/>
        <Fruits sans={sans || null}/>
        <div style={{ fontSize: 13, color: KIT.txt2 }}>Simulation approchée (modèle de Machado et coll., 2009) : elle donne une idée, pas la perception exacte d’une personne.</div>
      </Section></div>
    </div>);
}
function rgbHex(css) { const m = css.match(/\d+/g) || [0, 0, 0]; return `#${m.slice(0, 3).map(x => Number(x).toString(16).padStart(2, '0')).join('')}`; }

export function SimulationCouleur1() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_P1));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('coul1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLE_P1, VIDE), [g2, setG2] = useEtatPersistant(CLE_P2, VIDE);
  const [s, setS] = useState({ lam: 450, r: 0, v: 0, b: 0, vision: 'M', lum: 'blanche', f1: 'aucun', f2: 'aucun', c: false, m: false, j: false, centre: 470 });
  const set = (k, x) => setS(o => ({ ...o, [k]: x }));
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('rvb');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guide = parc === 1 ? g1 : g2, setGuide = parc === 1 ? setG1 : setG2;
  const okCyan = s.r <= 15 && s.v >= 85 && s.b >= 85, okOrange = Math.abs(s.r - 100) <= 15 && Math.abs(s.v - 50) <= 15 && s.b <= 15;
  const deuxF = combine(filtreDe(s.f1), filtreDe(s.f2)), okVert = !!deuxF && B.nomCouleur(deuxF.v) === 'vert';
  const okEncreVert = s.c && !s.m && s.j;

  const ETAPES1 = [
    { id: 'recepteurs', titre: 'Deux types de cellules sur la rétine',
      texte: <>La rétine contient deux types de cellules sensibles à la lumière. Les <strong>bâtonnets</strong>, très sensibles, fonctionnent dans la pénombre ; il n’en existe qu’un seul type. Les <strong>cônes</strong>, moins sensibles, fonctionnent en plein jour ; il en existe <strong>trois types</strong>, notés S, M et L, dont les sensibilités sont tracées ci-contre.</>,
      tache: { type: 'qcm', q: 'Pourquoi ne distingue-t-on presque plus les couleurs la nuit ?', ordreFixe: true, bonne: 2,
        options: ['Les objets perdent leur couleur quand il fait noir', 'La pupille se ferme dans la pénombre', 'Seuls les bâtonnets (un seul type) fonctionnent', 'Les cônes S cessent de fonctionner la nuit'],
        expl: 'La nuit, la lumière est trop faible pour les cônes : seuls les bâtonnets réagissent. Comme ils sont tous du même type, ils renseignent sur la quantité de lumière, pas sur sa composition : on voit en nuances de gris.',
        indice: 'Combien de types de bâtonnets y a-t-il ? Peut-on comparer des réponses avec un seul type de cellule ?' } },
    { id: 'lire', titre: 'Lire les courbes de sensibilité',
      texte: <>Une lumière <strong>monochromatique</strong> n’a qu’une seule longueur d’onde λ. Chaque type de cône est plus ou moins stimulé selon λ : on lit sa stimulation sur sa courbe. Réglez λ et lisez les trois valeurs.</>,
      tache: { type: 'qcm', q: 'Pour une lumière de 600 nm (vue orangée), quels cônes sont stimulés ?', ordreFixe: true, bonne: 1,
        options: ['Seulement les cônes L', 'L fortement, M à moitié environ, S pas du tout', 'Les trois types de cônes autant les uns que les autres', 'Seulement les cônes M, et un peu les cônes S'],
        expl: `À 600 nm, on lit environ ${M.nbf(M.stimMono(600).L)} % pour L et ${M.nbf(M.stimMono(600).M)} % pour M ; S n’est pas stimulé. La plupart des lumières stimulent plusieurs types de cônes à la fois.`,
        indice: 'Réglez λ sur 600 nm et regardez les points posés sur chaque courbe.' } },
    { id: 'stimulus', titre: 'Pas de « cône du vert »',
      retenirTitre: 'Trois types de cônes', retenir: <><CarteCones/><ul style={ULS}><li>Jour : les cônes S, M, L ; nuit : les bâtonnets, qui ne distinguent pas les couleurs.</li><li>La couleur perçue dépend de la façon dont les trois cônes sont stimulés.</li></ul></>,
      texte: <>Le cerveau compare les stimulations des trois types de cônes. Les barres montrent leur <strong>répartition</strong> (le cône le plus stimulé vaut 100 %) et le disque la couleur perçue. Réglez λ = 540 nm, une lumière vue verte.</>,
      tache: { type: 'qcm', q: 'Que montre la lumière de 540 nm ?', ordreFixe: true, bonne: 3,
        options: ['Seuls les cônes M : ce sont les « cônes du vert »', 'Les trois types de cônes autant', 'Seuls les cônes S et L sont stimulés', 'M et L presque autant : pas de « cône du vert »'],
        expl: 'À 540 nm, M est au maximum et L presque autant. Le vert vient d’une répartition (M un peu plus que L, S presque nul), pas d’un cône qui « verrait le vert ». C’est pourquoi on note les cônes S, M, L (courtes, moyennes, grandes longueurs d’onde) et non R, V, B.',
        indice: 'Comparez les barres M et L à 540 nm.' } },
    { id: 'jaune', titre: 'Rouge + vert = jaune ?',
      texte: <>À gauche, une lumière monochromatique de <strong>575 nm</strong>, vue jaune. À droite, un écran allume ensemble ses lumières <strong>rouge</strong> et <strong>verte</strong> : il n’y a aucune lumière de 575 nm. Comparez les deux répartitions de stimulation.</>,
      tache: { type: 'qcm', q: 'Pourquoi voit-on du jaune dans les deux cas ?', ordreFixe: true, bonne: 0,
        options: ['Même répartition des stimulations S, M, L', 'Rouge et vert se mélangent en une lumière de 575 nm', 'Les cônes M voient le vert et les cônes L le rouge', 'L’écran contient une lumière jaune cachée'],
        expl: 'Le mélange rouge + vert stimule les cônes à peu près comme la lumière de 575 nm (S presque nul, M et L élevés) : le cerveau ne fait pas la différence. C’est la synthèse additive : l’œil « additionne » les lumières qu’il reçoit.',
        indice: 'Comparez les barres S, M, L à gauche et à droite.' } },
    { id: 'ecran', titre: 'L’écran : trois lumières',
      texte: <>Un écran affiche chaque point avec trois petites lumières, <strong>rouge, verte et bleue</strong> (R, V, B), réglées de 0 à 100 %. Les trois disques montrent leur superposition. Réglez les trois lumières pour obtenir du <strong>cyan</strong>.</>,
      tache: { type: 'action', ok: okCyan, consigne: okCyan ? '✓ Cyan = vert + bleu, sans rouge.' : 'Réglez les trois curseurs.', attente: okCyan ? null : s.r > 15 ? 'Il y a trop de rouge.' : 'Il manque du vert ou du bleu.' } },
    { id: 'blanc', titre: 'Blanc, gris et noir',
      texte: <>On note (R, V, B) les trois intensités, en %. Essayez (100 ; 100 ; 100), (50 ; 50 ; 50) puis (0 ; 0 ; 0).</>,
      tache: { type: 'qcm', q: 'Comment un écran affiche-t-il un gris ?', ordreFixe: true, bonne: 1,
        options: ['Seulement la lumière bleue, réglée très faiblement', 'Les trois lumières, à la même intensité moyenne', 'Les trois lumières éteintes en même temps', 'Le rouge et le vert à fond'],
        expl: 'Blanc : (100 ; 100 ; 100). Gris : les trois intensités égales et plus faibles, par exemple (50 ; 50 ; 50). Noir : (0 ; 0 ; 0), tout éteint. Le blanc de l’écran n’est pas une « vraie » lumière blanche (toutes les longueurs d’onde) : il en donne la même sensation.',
        indice: 'Essayez les trois réglages proposés dans l’énoncé.' } },
    { id: 'orange', titre: 'Les composantes (R, V, B) d’une couleur',
      texte: <>Un logiciel de dessin décrit chaque couleur par ses <strong>composantes (R, V, B)</strong> (en anglais RGB : red, green, blue). Trouvez celles de l’<strong>orange</strong> du carré témoin, à 15 points près.</>,
      tache: { type: 'action', ok: okOrange, consigne: okOrange ? '✓ Orange ≈ (100 ; 50 ; 0) : beaucoup de rouge, moitié moins de vert, pas de bleu.' : 'Comparez votre couleur au carré témoin.', attente: okOrange ? null : s.b > 15 ? 'Il ne faut pas de bleu.' : s.r < 85 ? 'Il faut plus de rouge.' : s.v > 65 ? 'Trop de vert : la couleur tire vers le jaune.' : 'Pas assez de vert : la couleur tire vers le rouge.' } },
    { id: 'magenta', titre: 'Une couleur absente de l’arc-en-ciel',
      texte: <>Allumez le rouge et le bleu, sans vert : l’écran affiche du <strong>magenta</strong>. Regardez quels cônes sont stimulés, et cherchez sur les courbes une longueur d’onde qui donnerait la même répartition.</>,
      tache: { type: 'qcm', q: 'Pourquoi le magenta n’apparaît-il pas dans le spectre de la lumière blanche ?', ordreFixe: true, bonne: 2,
        options: ['Sa longueur d’onde est trop grande pour notre œil', 'Il est trop peu lumineux pour apparaître dans le spectre', 'S et L stimulés, M peu : impossible avec une seule λ', 'C’est un mélange de vert et de bleu'],
        expl: 'Une lumière d’une seule longueur d’onde qui stimule S (vers 450 nm) ne stimule pas L, et inversement. La combinaison « S et L sans M » ne peut venir que d’un mélange : le magenta est une couleur non spectrale.',
        indice: 'Sur les courbes, existe-t-il une seule longueur d’onde où S et L sont tous deux élevés et M faible ?' } },
    { id: 'daltonien', titre: 'Un œil sans cônes M',
      retenirTitre: 'Synthèse additive', retenir: <><CarteAdditive/><ul style={ULS}><li>Les lumières s’ajoutent dans l’œil : R + V = jaune, V + B = cyan, R + B = magenta, R + V + B = blanc.</li><li>Une couleur d’écran se décrit par ses composantes (R, V, B).</li></ul></>,
      texte: <>Dans la <strong>deutéranopie</strong>, une forme de daltonisme, la rétine n’a pas de cônes M. Les courbes montrent les deux cônes restants et les lumières verte (545 nm) et rouge (625 nm) d’un écran.</>,
      tache: { type: 'qcm', q: 'Quelles lumières de l’écran cet œil a-t-il du mal à distinguer ?', ordreFixe: true, bonne: 0,
        options: ['La rouge et la verte', 'La bleue et la verte', 'La bleue et la rouge', 'Aucune : il voit toutes les couleurs'],
        expl: 'Sans cônes M, la verte et la rouge ne stimulent que les cônes L (S presque pas) : elles ne diffèrent que par l’intensité. En réglant leur intensité, on peut les rendre identiques pour cet œil.',
        indice: 'Sans la courbe M, comparez ce que stimulent 545 nm et 625 nm.' } },
    { id: 'fruits', titre: 'Voir comme une personne daltonienne',
      texte: <>Voici une corbeille de fruits. Choisissez « deutéranopie » : l’image simule ce que voit une personne sans cônes M (simulation approchée).</>,
      tache: { type: 'qcm', q: 'Qu’est-ce qui devient difficile pour cette personne ?', ordreFixe: true, bonne: 1,
        options: ['Distinguer le citron jaune de la prune bleue', 'Distinguer les fraises des feuilles', 'Voir la forme des fruits', 'Voir les fruits dans la pénombre'],
        expl: 'Rouge et vert sont confondus : fraises et feuilles prennent des teintes voisines. Les formes et les contrastes de luminosité restent visibles.',
        indice: 'Comparez la couleur des fraises et celle des feuilles dans les deux visions.' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      texte: <>Vous savez dire le rôle des bâtonnets et des cônes, lire les courbes de sensibilité, expliquer la synthèse additive et le codage (R, V, B) d’un écran, et expliquer le daltonisme. Parcours suivant : « 2. La couleur des objets ».</>, tache: null },
  ];

  const pomme = B.objet('tomate'), papier = B.objet('papier');
  const ETAPES2 = [
    { id: 'objet', titre: 'Un objet éclairé en lumière blanche',
      texte: <>On simplifie la lumière blanche en trois parts : rouge, verte et bleue. Un objet opaque <strong>absorbe</strong> une partie de la lumière qu’il reçoit et <strong>diffuse</strong> le reste dans toutes les directions : c’est la lumière diffusée qui arrive à l’œil.</>,
      tache: { type: 'qcm', q: 'Pourquoi la tomate paraît-elle rouge en lumière blanche ?', ordreFixe: true, bonne: 3,
        options: ['Elle émet de la lumière rouge', 'Elle absorbe la lumière rouge', 'Elle transforme le vert et le bleu en rouge', 'Elle diffuse le rouge, absorbe vert et bleu'],
        expl: 'La tomate n’émet pas de lumière : elle diffuse la part rouge de la lumière blanche et absorbe les parts verte et bleue. L’œil reçoit seulement du rouge.',
        indice: 'Regardez les trois petites cases « diffusée vers l’œil ».' } },
    { id: 'eclairage', titre: 'Changer l’éclairage',
      texte: <>La tomate est maintenant éclairée par une lampe <strong>verte</strong>. Vous pouvez essayer d’autres lampes.</>,
      tache: { type: 'qcm', q: 'De quelle couleur paraît la tomate en lumière verte ?', ordreFixe: true, bonne: 2,
        options: ['Rouge, comme en plein jour', 'Verte', 'Noire', 'Jaune'],
        expl: 'La tomate absorbe le vert et la lampe n’envoie pas de rouge : rien n’est diffusé, la tomate paraît noire. La couleur d’un objet dépend de la lumière qui l’éclaire.',
        indice: 'Quelles lumières arrivent sur la tomate ? Lesquelles diffuse-t-elle ?' } },
    { id: 'papier', titre: 'Une feuille blanche en lumière colorée',
      texte: <>Une feuille de papier blanc diffuse les trois parts de la lumière. On l’éclaire avec une lampe <strong>magenta</strong>.</>,
      tache: { type: 'qcm', q: 'De quelle couleur paraît la feuille ?', ordreFixe: true, bonne: 0,
        options: ['Magenta', 'Blanche', 'Noire', 'Verte'],
        expl: 'La feuille diffuse tout ce qu’elle reçoit : rouge et bleu. Elle paraît magenta. Un objet « blanc » prend la couleur de la lumière qui l’éclaire.',
        indice: 'Un objet blanc diffuse toutes les lumières qu’il reçoit.' } },
    { id: 'filtre', titre: 'Un filtre devant la lampe',
      texte: <>On place un <strong>filtre cyan</strong> devant une lampe blanche ; la lumière éclaire une feuille blanche. Un filtre <strong>transmet</strong> une partie de la lumière et absorbe le reste.</>,
      tache: { type: 'qcm', q: 'Quelles lumières le filtre cyan transmet-il ?', ordreFixe: true, bonne: 1,
        options: ['Le rouge seulement', 'Le vert et le bleu', 'Le rouge et le bleu', 'Toutes'],
        expl: 'Cyan = vert + bleu : le filtre cyan transmet le vert et le bleu et absorbe le rouge. La feuille, qui diffuse tout, paraît cyan.',
        indice: 'Regardez les cases « après le filtre ».' } },
    { id: 'deuxFiltres', titre: 'Deux filtres l’un derrière l’autre',
      retenirTitre: 'La couleur d’un objet', retenir: <><CarteObjet/><ul style={ULS}><li>On voit la lumière diffusée par l’objet : le reste est absorbé.</li><li>La couleur perçue dépend aussi de la lumière qui l’éclaire ; un filtre ne transmet que certaines lumières.</li></ul></>,
      texte: <>Choisissez <strong>deux filtres</strong> à placer devant la lampe blanche pour que la feuille paraisse <strong>verte</strong>. Chaque filtre retire sa part de lumière.</>,
      tache: { type: 'action', ok: okVert, consigne: okVert ? `✓ ${deuxF.nom} : seul le vert passe les deux filtres.` : 'Choisissez deux filtres.', attente: okVert ? null : deuxF ? `Avec ces filtres, la feuille paraît ${B.nomCouleur(deuxF.v)}.` : 'Il faut deux filtres.' } },
    { id: 'lumiereColoree', titre: 'Un filtre sur une lumière colorée',
      texte: <>On éclaire maintenant avec une lampe <strong>verte</strong> à travers un <strong>filtre magenta</strong>, toujours sur la feuille blanche.</>,
      tache: { type: 'qcm', q: 'Que voit-on sur la feuille ?', ordreFixe: true, bonne: 3,
        options: ['Du magenta', 'Du vert', 'Du blanc', 'Du noir'],
        expl: 'Le filtre magenta transmet le rouge et le bleu et absorbe le vert ; la lampe n’envoie que du vert : tout est absorbé, la feuille paraît noire.',
        indice: 'Le filtre magenta laisse passer quelles lumières ? La lampe en envoie-t-elle ?' } },
    { id: 'encres', titre: 'Les encres d’une imprimante',
      texte: <>Une imprimante couleur utilise des encres <strong>cyan, magenta et jaune</strong> sur du papier blanc. Chaque encre <strong>absorbe</strong> une part de la lumière : le cyan absorbe le rouge, le magenta le vert, le jaune le bleu. Choisissez les encres qui donnent du <strong>vert</strong>.</>,
      tache: { type: 'action', ok: okEncreVert, consigne: okEncreVert ? '✓ Cyan + jaune : le rouge et le bleu sont absorbés, il reste le vert.' : 'Cochez des encres.', attente: okEncreVert ? null : s.m ? 'Le magenta absorbe le vert : retirez-le.' : 'Il faut absorber à la fois le rouge et le bleu.' } },
    { id: 'imprimante', titre: 'Mélanger des peintures',
      texte: <>Les peintures fonctionnent comme les encres : chacune absorbe une part de la lumière. Un peintre verse dans un pot de la peinture <strong>magenta</strong> et de la peinture <strong>jaune</strong>, puis mélange. Vous pouvez vous aider des encres ci-dessous.</>,
      tache: { type: 'qcm', q: 'De quelle couleur est le mélange, en lumière blanche ?', ordreFixe: true, bonne: 2,
        options: ['Du blanc', 'Du vert', 'Du rouge', 'Du noir'],
        expl: 'Le magenta absorbe le vert, le jaune absorbe le bleu : seul le rouge n’est absorbé par aucune des deux peintures, le mélange paraît rouge. C’est une synthèse soustractive.',
        indice: 'Quelle lumière n’est absorbée ni par le magenta, ni par le jaune ?' } },
    { id: 'colorant', titre: 'Le spectre d’absorption d’un colorant',
      retenirTitre: 'Synthèse soustractive', retenir: <><CarteSoustractive/><ul style={ULS}><li>Chaque encre ou filtre absorbe une part de la lumière : C absorbe R, M absorbe V, J absorbe B.</li><li>M + J = rouge, C + J = vert, C + M = bleu, C + M + J = noir.</li></ul></>,
      texte: <>Un colorant en solution absorbe surtout certaines longueurs d’onde. Réglez la bande d’absorption sur <strong>530 nm</strong> (dans le vert) et regardez la couleur de la solution en lumière blanche.</>,
      tache: { type: 'qcm', q: 'De quelle couleur paraît une solution qui absorbe surtout le vert ?', ordreFixe: true, bonne: 1,
        options: ['Verte', 'Magenta', 'Jaune orangé', 'Noire'],
        expl: 'La solution transmet le rouge et le bleu, non absorbés : on la voit magenta. La couleur perçue est celle de la lumière non absorbée ; elle « complète » la couleur absorbée.',
        indice: 'Quelles lumières restent quand on retire le vert de la lumière blanche ?' } },
    { id: 'synthese', titre: 'Additive ou soustractive ?',
      texte: <>Un peintre pose côte à côte de petites touches de peinture bleue et jaune, sans les mélanger. Vue de loin, chaque petite zone envoie à l’œil un peu de bleu et un peu de jaune.</>,
      tache: { type: 'qcm', q: 'Quelle synthèse des couleurs se produit pour l’observateur éloigné ?', ordreFixe: true, bonne: 0,
        options: ['Une synthèse additive, faite par l’œil, comme pour un écran', 'Une synthèse soustractive, comme dans un mélange de peintures', 'Aucune : on voit chaque touche séparément', 'Une synthèse soustractive faite par le papier'],
        expl: 'Les touches juxtaposées envoient leurs lumières à l’œil, qui les additionne (bleu + jaune → teinte claire, presque blanche ou grise). Mélangées dans le pot, chacune absorberait sa part (synthèse soustractive) : avec un bleu et un jaune « purs », il ne resterait rien (noir) ; en pratique, les peintures bleue et jaune renvoient toutes deux un peu de vert, et le mélange paraît vert.',
        indice: 'Les peintures sont-elles mélangées ou seulement juxtaposées ? Où se fait le « mélange » ?' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      texte: <>Vous savez expliquer la couleur perçue d’un objet, prévoir l’effet d’un éclairage coloré ou d’un filtre, expliquer la synthèse soustractive des encres et dire si un procédé d’image est additif (écran, juxtaposition) ou soustractif (impression, mélange de peintures). En exploration, combinez lumières, filtres et encres ; en défi, prévoyez des couleurs.</>, tache: null },
  ];
  const ETAPES = parc === 1 ? ETAPES1 : ETAPES2;
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(d => (t === 'rvb' ? { ...M.tirageDefiRVB(Math.random, d && d.genre === 'rvb' ? d.cible.nom : null), genre: 'rvb', verifie: false, corr: false } : { ...M.tirageDefiObjet(), genre: 'objet', verifie: false, corr: false }));
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc === 1
    ? <button onClick={() => setParc(2)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>;

  // ---------- scènes du parcours ----------
  const box = ch => <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 8 }}>{ch}</div>;
  const curLam = <div style={{ margin: '0 8px' }}><Curseur nom="Longueur d’onde λ" valeur={s.lam} onChange={x => set('lam', x)} min={400} max={700} pas={5} unite={`${NB}nm`} decimales={0} couleur="#7c3aed"/></div>;
  const rvbCur = RVB3([s.r, x => set('r', x)], [s.v, x => set('v', x)], [s.b, x => set('b', x)]);
  const ecranG = <Ecran r={s.r / 100} v={s.v / 100} b={s.b / 100}/>;
  const resolu = !!((guide.reussies && guide.reussies[idx]) || (guide.reps && guide.reps[`vu${idx}`]));
  const objScene = (lumId, filtre, o, cache = null) => <SceneObjet lum={B.lumiere(lumId).v} filtre={filtre} obj={o} cache={resolu ? null : cache}/>;
  function sceneGuide() {
    if (parc === 1) {
      if (idE === 'recepteurs') return box(<GrapheCones/>);
      if (idE === 'lire') return box(<><GrapheCones marques={[{ lam: s.lam }]}/>{curLam}</>);
      if (idE === 'stimulus') return box(<><GrapheCones marques={[{ lam: s.lam }]}/>{curLam}<Barres rep={M.repartition(M.stimMono(s.lam))} couleur={M.cssMono(s.lam)}/></>);
      if (idE === 'jaune') return box(<div className="c1-deux">
        <Barres titre="lumière de 575 nm" rep={M.repartition(M.stimMono(575))} couleur={M.cssMono(575)}/>
        <Barres titre="écran : rouge + vert" rep={repSpectre(M.lumRVB(1, 1, 0))} couleur={M.cssRVB(1, 1, 0)}/></div>);
      if (idE === 'ecran' || idE === 'blanc') return box(<>{ecranG}{rvbCur}</>);
      if (idE === 'orange') return box(<>{ecranG}<div style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '0 8px' }}><span style={{ width: 54, height: 40, borderRadius: 8, background: M.cssRVB(1, 0.5, 0), border: '2px solid #cbd5e1' }}/><span style={{ fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>carré témoin : orange</span></div>{rvbCur}</>);
      if (idE === 'magenta') return box(<><GrapheCones marques={[{ lam: M.LUMINOPHORES.B }, { lam: M.LUMINOPHORES.R }]} valeurs={false}/><Barres titre="écran : rouge + bleu" rep={repSpectre(M.lumRVB(1, 0, 1))} couleur={M.cssRVB(1, 0, 1)}/></>);
      if (idE === 'daltonien') return box(<><GrapheCones marques={[{ lam: M.LUMINOPHORES.V }, { lam: M.LUMINOPHORES.R }]} sans="M"/><div className="c1-deux"><Barres titre="lumière verte, sans cônes M" rep={repSpectre(M.lumRVB(0, 1, 0), 'M')} couleur={M.vuPar('#00ff00', 'M')} sans="M" percu="vue (simulée)"/><Barres titre="lumière rouge, sans cônes M" rep={repSpectre(M.lumRVB(1, 0, 0), 'M')} couleur={M.vuPar('#ff0000', 'M')} sans="M" percu="vue (simulée)"/></div></>);
      if (idE === 'fruits') return box(<><div style={{ margin: '0 8px' }}><Choix nom="Vision" valeur={s.vision} onChange={x => set('vision', x)} options={OPT_VISION}/></div><Fruits sans={s.vision || null}/></>);
      return box(<Ecran r={1} v={1} b={1}/>);
    }
    if (idE === 'objet') return box(objScene('blanche', null, pomme));
    if (idE === 'eclairage') return box(<>{objScene(s.lum === 'blanche' ? 'verte' : s.lum, null, pomme, 'diff')}<div style={{ margin: '0 8px' }}><Choix nom="Lampe" valeur={s.lum === 'blanche' ? 'verte' : s.lum} onChange={x => set('lum', x)} options={OPT_LUM}/></div></>);
    if (idE === 'papier') return box(objScene('magenta', null, papier, 'diff'));
    if (idE === 'filtre') return box(objScene('blanche', B.verre('filtre-cyan'), papier, 'filtre'));
    if (idE === 'deuxFiltres') return box(<>{objScene('blanche', deuxF, papier)}<div className="c1-deux" style={{ margin: '0 8px' }}><Choix nom="Filtre 1" valeur={s.f1} onChange={x => set('f1', x)} options={OPT_FILTRE}/><Choix nom="Filtre 2" valeur={s.f2} onChange={x => set('f2', x)} options={OPT_FILTRE}/></div></>);
    if (idE === 'lumiereColoree') return box(objScene('verte', B.verre('filtre-magenta'), papier, 'filtre'));
    if (idE === 'encres' || idE === 'imprimante') return box(<><div style={{ margin: '0 8px' }}><Coche nom="cyan" v={s.c} set={x => set('c', x)} c="#06b6d4"/><Coche nom="magenta" v={s.m} set={x => set('m', x)} c="#d946ef"/><Coche nom="jaune" v={s.j} set={x => set('j', x)} c="#eab308"/></div><Soustractive c={s.c} m={s.m} j={s.j}/></>);
    if (idE === 'colorant') return box(<><div style={{ margin: '0 8px' }}><Curseur nom="Longueur d’onde la plus absorbée" valeur={s.centre} onChange={x => set('centre', x)} min={430} max={640} pas={10} unite={`${NB}nm`} decimales={0} couleur="#7c3aed"/></div><SceneColorant centre={s.centre}/></>);
    if (idE === 'synthese') return box(<PointsPeintre/>);
    return box(<Soustractive c m j/>);
  }

  // ---------- défis ----------
  const verifier = () => {
    if (defi.genre === 'rvb') { const dq = M.diagDefiRVB(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterA(dq.ok); }
    else { const dq = M.diagDefiObjet(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterB(dq.ok); }
  };
  const maj = o => setDefi(d => ({ ...d, ...o, verifie: false, corr: false }));
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['rvb', 'Composantes (R, V, B)'], ['objet', 'Couleur d’un objet']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'rvb' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : les composantes (R, V, B) de la couleur témoin</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Réglez les trois lumières de l’écran pour reproduire la couleur <strong>{defi.cible.nom}</strong> du carré témoin, à {M.TOL_RVB} points près sur chaque lumière.</div>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', margin: '0 8px 6px' }}>
        <div style={{ textAlign: 'center' }}><div style={{ width: 70, height: 50, borderRadius: 8, background: M.cssRVB(...defi.cible.v.map(x => x / 100)), border: '2px solid #cbd5e1' }}/><div style={{ fontSize: 13, color: KIT.txt2 }}>témoin</div></div>
        <div style={{ textAlign: 'center' }}><div style={{ width: 70, height: 50, borderRadius: 8, background: M.cssRVB(defi.r / 100, defi.v / 100, defi.b / 100), border: '2px solid #cbd5e1' }}/><div style={{ fontSize: 13, color: KIT.txt2 }}>votre couleur</div></div>
      </div>
      {RVB3([defi.r, x => maj({ r: x })], [defi.v, x => maj({ v: x })], [defi.b, x => maj({ b: x })])}
      <IndiceDefi>Commencez par les lumières à fond (100 %) puis réglez les autres. Une composante à 50 % donne une teinte intermédiaire (ex. rouge + moitié de vert = orange).</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quelle couleur verra-t-on ?</div>
      <div style={{ ...lbl, marginBottom: 8 }}>Une lampe envoie une <strong>{defi.l.nom}</strong>{defi.f ? <> à travers <strong>{defi.f.nom}</strong></> : null}. Elle éclaire <strong>{defi.o.nom}</strong>. De quelle couleur paraît l’objet ?</div>
      <Choix nom="Couleur perçue" valeur={defi.choix} onChange={x => maj({ choix: x })} options={[['', 'choisir…'], ...M.CHOIX_COULEURS.map(c => [c, c])]}/>
      <IndiceDefi>Listez les lumières (rouge, verte, bleue) qui arrivent sur l’objet{defi.f ? ' après le filtre' : ''}, puis celles qu’il diffuse. Plus rien : noir.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'rvb' ? <>Composantes attendues : (R, V, B) = <strong>({defi.cible.v.join(' ; ')}) %</strong>.</>
        : <>L’objet reçoit : {B.listeBandes(defi.lumObjet)} ; il diffuse : {B.listeBandes(B.traverse(defi.lumObjet, defi.o.v))}. Il paraît <strong>{defi.rep}</strong>.</>}
    </div>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'rvb' ? <Ecran r={defi.r / 100} v={defi.v / 100} b={defi.b / 100}/> : (defi.verifie && defi.ok ? <SceneObjet lum={defi.l.v} filtre={defi.f} obj={defi.o}/> : <SceneObjet lum={defi.l.v} filtre={defi.f} obj={{ ...defi.o, v: [1, 1, 1], court: '?' }} montrerBandes={false}/>));

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Cônes</strong> : courbes de sensibilité S, M, L normalisées (maximum = 100 %), calculées à partir des fonctions colorimétriques de la CIE (1931) par la transformation de Hunt-Pointer-Estevez : formes réalistes, valeurs approchées (pics vers 450, 550 et 580 nm). Ce sont les sensibilités mesurées à l’entrée de l’œil (lumière filtrée par le cristallin) ; les pigments des cônes eux-mêmes absorbent le plus vers 420, 534 et 564 nm. On admet aussi que le nombre (0 à 255) d’un logiciel est proportionnel à l’intensité de chaque lumière (en réalité, les écrans appliquent une correction non linéaire).</li>
      <li><strong>Couleur perçue</strong> : elle dépend seulement de la répartition des stimulations S, M, L et de leur intensité (pas d’adaptation de l’œil, pas d’effet du fond). Les couleurs affichées par votre écran ne sont elles-mêmes qu’un mélange de trois lumières : les teintes monochromatiques ne peuvent être qu’imitées.</li>
      <li><strong>Écran</strong> : trois lumières à bande assez large (30 à 40 nm à mi-hauteur, comme des LED), centrées vers 460 nm (bleue), 545 nm (verte) et 625 nm (rouge) ; valeurs typiques d’un écran, choisies pour la simulation.</li>
      <li><strong>Objets, filtres, encres</strong> : modèle simplifié à trois bandes (rouge, verte, bleue) ; chaque objet ou filtre absorbe ou renvoie entièrement chaque bande. Les vrais spectres sont continus, et les vraies encres absorbent un peu en dehors de leur bande.</li>
      <li><strong>Colorant</strong> : bande d’absorption en forme de cloche (largeur et absorbance maximale choisies pour la simulation).</li>
      <li><strong>Daltonisme</strong> : simulation approchée (Machado, Oliveira et Fernandes, 2009) d’une absence totale d’un type de cônes ; elle donne une idée, pas la perception exacte d’une personne.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Trouvez une longueur d’onde qui stimule autant M que L. Quelle couleur voit-on ?</li>
        <li>Avec l’écran, cherchez les composantes (R, V, B) d’un violet, d’un rose, d’un gris foncé.</li>
        <li>Passez en « tritanopie » : quelles lumières deviennent difficiles à distinguer ?</li>
        <li>Sous quelles lampes le citron paraît-il noir ? rouge ? vert ?</li>
        <li>Faites glisser la bande d’absorption du colorant de 430 à 640 nm : quelles couleurs prend la solution ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Nuit : bâtonnets (pas de couleurs). Jour : trois types de cônes S, M, L.</li>
        <li>Synthèse additive (lumières, écrans) : R + V = jaune, V + B = cyan, R + B = magenta, R + V + B = blanc.</li>
        <li>Un objet diffuse la lumière qu’il n’absorbe pas ; sa couleur dépend de l’éclairage.</li>
        <li>Synthèse soustractive (encres, filtres) : C + J = vert, C + M = bleu, M + J = rouge, C + M + J = noir.</li>
        <li>Daltonisme : un type de cônes manque, certaines couleurs sont confondues.</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .c1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .c1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .c1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .c1-ex { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .c1-ex { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); } }
        .c1-deux { display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 620px) { .c1-deux { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Voir les couleurs : cônes, synthèses additive et soustractive</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Comment l’œil perçoit les <strong>couleurs</strong> avec trois types de <strong>cônes</strong>, comment un <strong>écran</strong> les fabrique avec trois lumières, et pourquoi un objet, un <strong>filtre</strong> ou une <strong>encre</strong> paraît d’une couleur donnée.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. L’œil et la couleur'], [2, '2. La couleur des objets']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{[g1, g2][k - 1].etape > 0 ? ` (étape ${[g1, g2][k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`c1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'rvb' ? suiviA : suiviB}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && defi && <div style={{ ...styleBoite, padding: 6 }}>{sceneDefi}</div>}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        <Exploration/>
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}

// touches juxtaposées (pointillisme) : vues de près puis de loin
function PointsPeintre() {
  const pts = []; for (let i = 0; i < 12; i++) for (let k = 0; k < 8; k++) pts.push([20 + i * 18 + (k % 2) * 9, 22 + k * 18, (i + k) % 2 ? '#2563eb' : '#facc15']);
  return (
    <svg viewBox="0 0 480 190" style={{ width: '100%', maxWidth: 480, display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 }} role="img" aria-label="À gauche, de près : des touches bleues et jaunes juxtaposées. À droite, de loin : l’œil additionne leurs lumières et voit une teinte claire, grisée.">
      <text x="128" y="14" textAnchor="middle" fontSize="15" fontWeight="700" fill="#475569">de près</text>
      {pts.map(([x, y, c], i) => <circle key={i} cx={x} cy={y + 6} r="7.5" fill={c} />)}
      <text x="380" y="14" textAnchor="middle" fontSize="15" fontWeight="700" fill="#475569">de loin</text>
      <rect x="320" y="30" width="120" height="120" rx="10" fill="rgb(190,190,175)" stroke="#cbd5e1" strokeWidth="2" />
      <text x="380" y="176" textAnchor="middle" fontSize="14" fontWeight="600" fill="#475569">teinte vue (illustration)</text>
    </svg>);
}
