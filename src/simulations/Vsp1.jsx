import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as V from "./vsp1Modele";
import { Vue3D, Lewis, Cram, ChiBarres } from "./geometrieScenes";
import { Mesomerie, LiaisonsH, Ebullition, Energies, CarteVSEPR, CarteMesomerie, CartePolarite, CarteInteractions, CarteEbullition } from "./Vsp1Scene";
import { Chips, StyleAnim } from "./exploAnim";

// ====================================================
// SIM 421 — « De la structure aux propriétés : géométrie, polarité, interactions » (première STL, PCM, Constitution de la matière).
//  Parcours 1 « Lewis, VSEPR et mésomérie » : doublets d'un schéma de Lewis, type AXₙEₘ, géométrie, angle, double liaison, formes mésomères du nitrate et du carbonate.
//  Parcours 2 « Polarité et interactions » : électronégativité, liaison polarisée, polarité et géométrie, liaison hydrogène, énergies, températures d'ébullition.
//  Capacités visées (jamais affichées) : parties « Schéma de Lewis, VSEPR » et « Électronégativité… lien entre structure et propriétés physiques » du programme de PCM de 1STL (annexe 3).
//  Modèle 3D, Lewis et Cram : composants de la sim 155 (réutilisés sans modification). Notions de la séquence 1 du Moodle PCM 1STL de Montpellier,
//  sans ses activités, espèces ni valeurs (liste interdite : claude/suivi_voieA_1STL_PCM.md).
// ====================================================
const BLEU = '#0369a1', NB = V.NB, nb = V.nbf;
const SIM_ID = 421, CLES = ['vsp1-guide-p1', 'vsp1-guide-p2'];
declarerDefis(SIM_ID, [['geom', 'Quelle géométrie ?'], ['pol', 'Polaire ou apolaire ?']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options, aide }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    {aide && <span style={{ display: 'block', fontSize: 13, fontWeight: 400, marginTop: 3 }}>{aide}</span>}
  </label>);
const E = V.espece;
const NF3 = E('NF3'), CH2O = E('CH2O'), CO2 = E('CO2');
const Tableau = ({ lignes, titre }) => <div style={{ ...styleBoite, padding: 8, maxWidth: 440, margin: '0 auto' }}>
  {titre && <div style={{ fontWeight: 700, fontSize: 14.5, color: KIT.txt, marginBottom: 6 }}>{titre}</div>}
  {lignes.map(([a, b, c]) => <div key={a} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 12, padding: '5px 0', borderTop: `1px solid ${KIT.bord}`, fontSize: 14.5 }}><span>{a}</span><span>{b}</span><strong>{c}</strong></div>)}
</div>;
const VUES = { NF3: { ry: 30, rx: 15 }, NH3: { ry: 30, rx: 15 }, CH2Cl2: { ry: 15, rx: -20 }, CH4: { ry: 15, rx: -15 } };
const o3 = id => ({ h: 230, vue0: VUES[id] || { ry: -20, rx: 15 } });

// ---------- exploration ----------
function Exploration() {
  const [id, setId] = useState('NF3'), [nl, setNl] = useState(true), [ch, setCh] = useState(false), [gg, setGg] = useState(false), [vue, setVue] = useState('3d');
  const [ion, setIon] = useState('NO3'), [hyb, setHyb] = useState(false), [serie, setSerie] = useState('chaine'), [mol, setMol] = useState('butanol');
  const [ouv, setOuv] = useState({ mol: true, meso: false, coh: false });
  const e = E(id), p = V.polarite(e), L = V.liaisonsInfo(e);
  const dmax = Math.max(...L.map(l => l.d));
  return (
    <div className="vsp1-ex">
      <div className="vsp1-ex-g" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div className="vsp1-o1" style={{ ...styleBoite, padding: 6 }}>
          {vue === '3d' ? <Vue3D key={id} ent={e} showNL={nl} charges={ch} G={gg} {...o3(e.id)} aria={`Modèle 3D de ${e.nom} ${e.f} : ${e.forme}${nl && e.m ? `, ${e.m} doublet${e.m > 1 ? 's' : ''} non liant${e.m > 1 ? 's' : ''} en violet` : ''}.`} />
            : vue === 'lewis' ? <Lewis ent={e} maxWidth={340} /> : <Cram ent={e} maxWidth={340} />}
          <Chips items={[['type', V.notationAXE(e), '#0f172a'], ['géométrie', e.forme, BLEU], ['Δχ max', nb(dmax, 1), '#b45309'], ['molécule', p.polaire ? 'polaire' : 'apolaire', p.polaire ? '#b91c1c' : '#15803d']]} />
        </div>
        <div className="vsp1-o3" style={{ ...styleBoite, padding: 6 }}>
          {ouv.meso ? <Mesomerie ion={ion} hybride={hyb} /> : ouv.coh ? <><Ebullition serie={serie} /><div style={{ marginTop: 8 }}><LiaisonsH espece={mol} /></div></> : <ChiBarres atomes={['H', 'C', 'N', 'O', 'F', 'S', 'Cl']} surligne={[...new Set(e.atomes.map(a => a.s))]} maxWidth={420} />}
        </div>
      </div>
      <div className="vsp1-ex-d" style={{ ...styleBoite, padding: 8, display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)', alignContent: 'start', alignSelf: 'start' }}>
        <div className="vsp1-o2"><Section titre={`Molécule · ${e.f} · ${V.notationAXE(e)}`} ouvert={ouv.mol} onBascule={() => setOuv(o => ({ ...o, mol: !o.mol }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <Choix nom="Molécule" valeur={id} onChange={setId} options={V.ESPECES.map(x => [x.id, `${x.f} : ${x.nom}`])} />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} role="group" aria-label="Représentation">
              {[['3d', 'Modèle 3D'], ['lewis', 'Lewis'], ['cram', 'Cram']].map(([k, l]) => <button key={k} onClick={() => setVue(k)} aria-pressed={vue === k} style={stylePetitBouton(vue === k, BLEU)}>{l}</button>)}
            </div>
            {vue === '3d' && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button onClick={() => setNl(v => !v)} aria-pressed={nl} style={stylePetitBouton(nl, '#6d28d9')}>Doublets non liants</button>
              <button onClick={() => setCh(v => !v)} aria-pressed={ch} style={stylePetitBouton(ch, '#b91c1c')}>Charges δ</button>
              <button onClick={() => setGg(v => !v)} aria-pressed={gg} style={stylePetitBouton(gg, '#c2410c')}>G⁺ et G⁻</button>
            </div>}
            <div style={{ fontSize: 13, color: KIT.txt2, lineHeight: 1.5 }}>{V.electronsValence(e)} électrons de valence, soit {V.doubletsTotal(e)} doublets : {V.doubletsLiants(e)} liants et {V.doubletsNonLiants(e)} non liants. Liaisons : {L.map(l => `${l.a}–${l.b} (Δχ = ${nb(l.d, 1)}, ${l.t === 'non' ? 'non polarisée' : 'polarisée'})`).filter((x, i, t) => t.indexOf(x) === i).join(' ; ')}.</div>
          </div>
        </Section></div>
        <div className="vsp1-o4"><Section titre={`Mésomérie · ${ion === 'NO3' ? 'NO₃⁻' : 'CO₃²⁻'}`} ouvert={ouv.meso} onBascule={() => setOuv(o => ({ ...o, meso: !o.meso, coh: false }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[['NO3', 'ion nitrate'], ['CO3', 'ion carbonate']].map(([k, l]) => <button key={k} onClick={() => setIon(k)} aria-pressed={ion === k} style={stylePetitBouton(ion === k, BLEU)}>{l}</button>)}
              <button onClick={() => setHyb(v => !v)} aria-pressed={hyb} style={stylePetitBouton(hyb, '#c2410c')}>Hybride</button>
            </div>
            <div style={{ fontSize: 13, color: KIT.txt2 }}>Les flèches courbes montrent le déplacement des doublets d’une forme à la suivante.</div>
          </div>
        </Section></div>
        <div className="vsp1-o5"><Section titre="Cohésion · températures d’ébullition" ouvert={ouv.coh} onBascule={() => setOuv(o => ({ ...o, coh: !o.coh, meso: false }))}>
          <div style={{ display: 'grid', gap: 8 }}>
            <Choix nom="Série comparée" valeur={serie} onChange={setSerie} options={Object.entries(V.SERIES).map(([k, s]) => [k, s.titre])} />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[['butanol', 'butan-1-ol'], ['ether', 'éthoxyéthane']].map(([k, l]) => <button key={k} onClick={() => setMol(k)} aria-pressed={mol === k} style={stylePetitBouton(mol === k, '#c2410c')}>{l}</button>)}
            </div>
          </div>
        </Section></div>
      </div>
    </div>);
}

export function SimulationVsp1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('vsp1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE);
  const [nlVu, setNlVu] = useState(false), [choixPol, setChoixPol] = useState('');
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('geom');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guides = [g1, g2], setters = [setG1, setG2], guide = guides[parc - 1], setGuide = setters[parc - 1];

  const ETAPES1 = [
    { id: 'valence', titre: 'Compter les doublets',
      texte: <>Le schéma de Lewis d’une entité montre tous ses électrons de valence, regroupés en <strong>doublets</strong> (liants entre deux atomes, ou non liants sur un seul atome). On étudie le <strong>trifluorure d’azote</strong> NF₃. L’azote (colonne 15 du tableau périodique) a <strong>5</strong> électrons de valence, le fluor (colonne 17) en a <strong>7</strong>.</>,
      tache: { type: 'num', q: 'Combien de doublets compte le schéma de Lewis de NF₃ ?', unite: 'doublets', vrai: 13, tol: 0.001, affiche: v => nb(v, 0), cs: 2, carnet: 'doublets de NF₃',
        calcul: () => ['Électrons de valence : 5 + 3 × 7 = 26', 'Doublets : frac(26|2) = 13'],
        pieges: [[26, 'C’est le nombre d’électrons : un doublet en contient deux.', 0.001], [12, 'Il y a trois atomes de fluor : 5 + 3 × 7.', 0.001], [6, 'Il y a trois atomes de fluor : 5 + 3 × 7, puis on divise par 2.', 0.001]],
        expl: '26 électrons de valence, soit 13 doublets.', indice: 'Additionnez les électrons de valence de tous les atomes, puis divisez par 2.' } },
    { id: 'lewis', titre: 'Le schéma de Lewis de NF₃',
      texte: <>Voici le schéma de Lewis de NF₃ : chaque atome de fluor est lié à l’azote par une liaison simple ; les <strong>doublets non liants</strong> sont dessinés par un petit trait collé à l’atome. Chaque atome respecte la règle de l’<strong>octet</strong> : 8 électrons autour de lui (liaisons comprises).</>,
      tache: { type: 'num', q: 'Combien de doublets non liants y a-t-il au total dans ce schéma ?', unite: 'doublets', vrai: 10, tol: 0.001, affiche: v => nb(v, 0), cs: 2, carnet: 'doublets non liants de NF₃',
        calcul: () => ['13 doublets au total, dont 3 doublets liants (trois liaisons N–F)', 'Non liants : 13 − 3 = 10 (3 sur chaque F, 1 sur N)'],
        pieges: [[9, 'N’oubliez pas le doublet non liant de l’atome d’azote.', 0.001], [1, 'C’est le nombre de doublets non liants de l’azote seulement : comptez aussi ceux des fluors.', 0.001], [13, 'C’est le total : retirez les 3 doublets liants.', 0.001]],
        expl: '10 doublets non liants : 3 sur chaque atome F, 1 sur l’atome N.', indice: 'Total des doublets moins doublets liants (un par liaison simple).' } },
    { id: 'type', titre: 'Le type AXₙEₘ',
      texte: <>La théorie <strong>VSEPR</strong> : autour de l’atome central A, les doublets se repoussent et s’écartent au maximum. On note <strong>n</strong> le nombre d’atomes X liés à A et <strong>m</strong> le nombre de doublets non liants E portés par A : l’entité est de type <strong>AX<sub>n</sub>E<sub>m</sub></strong>. Ici A = N.</>,
      tache: { type: 'qcm', q: 'De quel type est NF₃ ?', ordreFixe: true, bonne: 1,
        options: ['AX₃ (trois atomes F)', 'AX₃E (trois F, un doublet)', 'AX₄ (quatre doublets en tout)', 'AX₃E₃ (doublets des F inclus)'],
        expl: 'Trois atomes de fluor liés à N (n = 3) et un doublet non liant sur N (m = 1) : AX₃E. Les doublets des atomes F ne comptent pas : seuls ceux de l’atome central.',
        indice: 'm ne compte que les doublets non liants de l’atome central.' } },
    { id: 'geom', titre: 'La géométrie',
      texte: <>Pour un type AX₃E, les quatre doublets de N pointent vers les sommets d’un tétraèdre. Mais la <strong>géométrie</strong> ne décrit que la position des <strong>atomes</strong> : le doublet non liant ne se voit pas.</>,
      tache: { type: 'qcm', q: 'Quelle est la géométrie de la molécule NF₃ ?', ordreFixe: true, bonne: 2,
        options: ['Tétraédrique, comme les doublets', 'Trigonale plane, N au centre', 'Pyramidale à base triangulaire', 'Coudée, comme l’eau'],
        expl: 'AX₃E : les trois atomes F forment la base d’une pyramide dont N est le sommet. La géométrie est pyramidale (à base triangulaire).',
        indice: 'Imaginez un tétraèdre dont un sommet est occupé par le doublet : que dessinent les quatre atomes ?' } },
    { id: 'vue3d', titre: 'Voir la molécule dans l’espace',
      retenirTitre: 'La théorie VSEPR', retenir: <><CarteVSEPR /><ul style={ULS}><li>Type AXₙEₘ : n atomes liés à A, m doublets non liants sur A.</li><li>La géométrie décrit les atomes ; les doublets non liants ne se voient pas.</li></ul></>,
      texte: <>Faites tourner le modèle de NF₃ (glisser, ou flèches). Affichez son doublet non liant avec le bouton. L’angle F–N–F vaut environ <strong>102°</strong>, moins que les 109,5° d’un tétraèdre parfait.</>,
      tache: { type: 'qcm', q: 'Pourquoi l’angle F–N–F est-il plus petit que 109,5° ?', ordreFixe: true, bonne: 0,
        options: ['Le doublet non liant repousse plus fort les liaisons', 'Les trois atomes de fluor s’attirent les uns les autres', 'L’azote est plus gros que le carbone', 'Les liaisons N–F sont des doubles liaisons'],
        expl: 'Un doublet non liant, plus proche de l’atome central, repousse davantage les doublets liants : les liaisons se resserrent (comme dans l’eau : 104,5°).',
        indice: 'Qu’est-ce qui distingue NF₃ d’une molécule AX₄ ?' } },
    { id: 'double', titre: 'Et une double liaison ?',
      texte: <>Le <strong>méthanal</strong> CH₂O (schéma de Lewis ci-contre) : l’atome central C est lié à deux H et, par une <strong>double liaison</strong>, à O. Pour la VSEPR, une liaison multiple compte comme <strong>un seul</strong> « X » : elle pointe dans une seule direction.</>,
      tache: { type: 'qcm', q: 'Quelle est la géométrie du méthanal ?', ordreFixe: true, bonne: 1,
        options: ['Tétraédrique, avec quatre doublets liants autour de C', 'Trigonale plane, angles proches de 120°', 'Pyramidale, comme NF₃', 'Linéaire, la double liaison en face'],
        expl: 'Trois atomes liés à C, aucun doublet non liant : AX₃, géométrie trigonale plane (angles d’environ 120°).',
        indice: 'Comptez les atomes liés à C, pas les doublets liants.' } },
    { id: 'meso1', titre: 'Un schéma de Lewis ne suffit pas toujours',
      texte: <>Voici un schéma de Lewis de l’<strong>ion nitrate</strong> NO₃⁻ : une double liaison N=O, deux liaisons simples N–O, des charges ⊖ sur deux atomes O et ⊕ sur N. Les flèches courbes déplacent des doublets : on obtient un autre schéma, une <strong>forme mésomère</strong>. Les atomes ne bougent pas.</>,
      tache: { type: 'num', q: 'Combien de formes mésomères différentes de ce type peut-on écrire pour NO₃⁻ ?', unite: 'formes', vrai: 3, tol: 0.001, affiche: v => nb(v, 0), cs: 1, carnet: 'formes mésomères du nitrate',
        calcul: () => ['La double liaison peut se placer sur chacun des trois atomes O', 'Trois formes mésomères'],
        pieges: [[1, 'Les flèches transforment ce schéma en un autre : il y en a plusieurs.', 0.001], [2, 'La double liaison peut être sur n’importe lequel des trois atomes O.', 0.001]],
        expl: 'Trois formes : la double liaison est tour à tour sur chacun des trois atomes O.', indice: 'Sur combien d’atomes O la double liaison peut-elle se trouver ?' } },
    { id: 'meso2', titre: 'L’ion réel : l’hybride',
      texte: <>L’ion réel n’est aucune de ces formes : c’est un <strong>hybride</strong> de résonance, où les doublets sont délocalisés sur les trois liaisons.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire des trois liaisons N–O de l’ion nitrate réel ?', ordreFixe: true, bonne: 3,
        options: ['Une est double, deux sont simples', 'Elles changent sans cesse de longueur au cours du temps', 'Deux sont doubles, une est simple', 'Elles sont identiques, entre simple et double'],
        expl: 'Les trois formes jouent le même rôle : les trois liaisons N–O sont identiques, intermédiaires entre une simple et une double. L’ion est trigonal plan (AX₃, angles de 120°).',
        indice: 'Les trois formes mésomères sont équivalentes : aucune liaison n’est privilégiée.' } },
    { id: 'carbonate', titre: 'L’ion carbonate',
      texte: <>L’<strong>ion carbonate</strong> CO₃²⁻ a aussi trois formes mésomères (ci-contre) : une double liaison C=O et deux atomes O portant une charge ⊖.</>,
      tache: { type: 'qcm', q: 'Quelle est la géométrie de l’ion carbonate ?', ordreFixe: true, bonne: 0,
        options: ['Trigonale plane, trois liaisons C–O identiques', 'Pyramidale, à cause des deux charges négatives sur O', 'Tétraédrique, avec un doublet sur C', 'Coudée, une liaison plus courte'],
        expl: 'Le carbone est lié à trois O et ne porte aucun doublet non liant : AX₃, trigonal plan ; l’hybride rend les trois liaisons identiques.',
        indice: 'L’atome C porte-t-il un doublet non liant ?' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      retenirTitre: 'Mésomérie', retenir: <><CarteMesomerie /><ul style={ULS}><li>Formes mésomères : mêmes atomes, doublets déplacés (flèches courbes).</li><li>L’hybride a des liaisons identiques : NO₃⁻ et CO₃²⁻ sont trigonaux plans.</li></ul></>,
      texte: <>Vous savez compter les doublets d’un schéma de Lewis, trouver le type AXₙEₘ et la géométrie d’une entité, expliquer un angle réduit par un doublet non liant, traiter une double liaison et écrire les formes mésomères du nitrate et du carbonate. Parcours suivant : « 2. Polarité et interactions ».</>, tache: null },
  ];

  const okChoix = choixPol === 'CH2Cl2';
  const ETAPES2 = [
    { id: 'chi', titre: 'L’électronégativité',
      texte: <>L’<strong>électronégativité</strong> χ d’un atome traduit sa capacité à attirer vers lui le doublet d’une liaison. Valeurs du cours : χ(N) = 3,0 et χ(F) = 4,0. Une liaison est dite <strong>polarisée</strong> si la différence Δχ dépasse 0,4 : l’atome le plus électronégatif porte une charge partielle <strong>δ−</strong>, l’autre <strong>δ+</strong>.</>,
      tache: { type: 'num', q: 'Que vaut Δχ pour la liaison N–F ?', unite: '', vrai: 1.0, tol: 0.01, affiche: v => nb(v, 1), cs: 2, carnet: 'Δχ de N–F',
        calcul: () => ['Δχ = χ(F) − χ(N) = 4,0 − 3,0 = 1,0', '1,0 > 0,4 : liaison polarisée, δ− sur F, δ+ sur N'],
        pieges: [[-1, 'Δχ est un écart : on le prend positif (le plus grand moins le plus petit).', 0.01], [7, 'Δχ se calcule avec les électronégativités, pas avec les électrons de valence.', 0.01]],
        expl: 'Δχ = 1,0 : liaison N–F polarisée, F porte δ−.', indice: 'Différence entre la plus grande et la plus petite électronégativité.' } },
    { id: 'ch', titre: 'Toutes les liaisons sont-elles polarisées ?',
      texte: <>On compare la liaison C–H (χ(C) = 2,5 ; χ(H) = 2,2) à la liaison N–F (Δχ = 1,0, trouvé à l’étape précédente).</>,
      tache: { type: 'qcm', q: 'La liaison C–H est-elle polarisée ?', ordreFixe: true, bonne: 2,
        options: ['Oui, C porte δ− car χ(C) > χ(H)', 'Oui, autant que la liaison N–F', 'Non, Δχ = 0,3 ne dépasse pas 0,4', 'Non, car les deux atomes sont des non-métaux'],
        expl: 'Δχ = 2,5 − 2,2 = 0,3 ≤ 0,4 : par convention, la liaison C–H est considérée comme non polarisée.',
        indice: 'Calculez Δχ et comparez à 0,4.' } },
    { id: 'co2', titre: 'Liaisons polarisées, molécule apolaire ?',
      texte: <>Dans le <strong>dioxyde de carbone</strong> CO₂, les deux liaisons C=O sont polarisées (Δχ = 1,0) : δ+ sur C, δ− sur chaque O. On note <strong>G⁺</strong> le centre des charges δ+ et <strong>G⁻</strong> celui des charges δ−. Une molécule est <strong>polaire</strong> si G⁺ et G⁻ sont distincts.</>,
      tache: { type: 'qcm', q: 'La molécule CO₂, linéaire, est-elle polaire ?', ordreFixe: true, bonne: 1,
        options: ['Oui, ses deux liaisons sont polarisées', 'Non, G⁺ et G⁻ sont tous deux sur C', 'Oui, l’oxygène est plus électronégatif', 'Non, car C et O sont liés deux fois'],
        expl: 'Les deux charges δ− sont symétriques par rapport à C : leur centre G⁻ est sur C, comme G⁺. G⁺ = G⁻ : la molécule est apolaire malgré ses liaisons polarisées.',
        indice: 'Où est le milieu des deux atomes O d’une molécule linéaire O=C=O ?' } },
    { id: 'nf3', titre: 'La polarité de NF₃',
      texte: <>Revenons à NF₃, pyramidale (parcours 1). Le modèle montre les charges partielles : δ+ sur N, δ− sur chaque F.</>,
      tache: { type: 'qcm', q: 'La molécule NF₃ est-elle polaire ?', ordreFixe: true, bonne: 3,
        options: ['Non, les trois liaisons se compensent', 'Non, toutes ses liaisons sont identiques', 'Oui, car N porte un doublet non liant', 'Oui, G⁻ est sous N, distinct de G⁺'],
        expl: 'G⁺ est sur N (sommet de la pyramide) ; G⁻ est au centre du triangle des trois F, en dessous : distincts, la molécule est polaire. C’est la géométrie qui décide. (En réalité NF₃ n’est que faiblement polaire : le doublet non liant de N compense en partie l’effet des liaisons.)',
        indice: 'Où est le centre des trois atomes F d’une pyramide dont N est le sommet ?' } },
    { id: 'choix', titre: 'Repérer une molécule polaire',
      retenirTitre: 'Polarité', retenir: <><CartePolarite /><ul style={ULS}><li>Liaison polarisée si Δχ &gt; 0,4 : δ− sur l’atome le plus électronégatif.</li><li>Molécule polaire si G⁺ et G⁻ sont distincts (la géométrie décide).</li></ul></>,
      texte: <>Choisissez la seule molécule <strong>polaire</strong> parmi les trois : disulfure de carbone CS₂ (χ(S) = 2,6), méthane CH₄ et dichlorométhane CH₂Cl₂ (χ(Cl) = 3,0 ; rappel : χ(C) = 2,5 et χ(H) = 2,2). Le modèle affiche G⁺ et G⁻.</>,
      tache: { type: 'action', ok: okChoix, consigne: okChoix ? '✓ CH₂Cl₂ : liaisons C–Cl polarisées, G⁺ et G⁻ distincts.' : 'Cliquez sur une molécule.', attente: choixPol && !okChoix ? (choixPol === 'CS2' ? 'CS₂ : Δχ = 0,1, aucune liaison polarisée : apolaire.' : 'CH₄ : liaisons C–H non polarisées : apolaire.') : null } },
    { id: 'liaisonH', titre: 'Entre les molécules : la liaison hydrogène',
      texte: <>Des interactions attirent les molécules entre elles. Les <strong>interactions de Van der Waals</strong> existent entre toutes les molécules. La <strong>liaison hydrogène</strong> s’établit entre un atome H, lié à un atome très électronégatif (O, N ou F), et un doublet non liant d’un atome très électronégatif d’une autre molécule. Ci-contre, deux molécules de butan-1-ol.</>,
      tache: { type: 'qcm', q: 'Quel atome d’une molécule de butan-1-ol peut être engagé dans une liaison hydrogène avec une voisine ?', ordreFixe: true, bonne: 2,
        options: ['N’importe quel atome H de la chaîne', 'L’atome de carbone lié à O', 'L’atome H lié à l’atome O', 'Aucun : la molécule est trop longue'],
        expl: 'Seul le H du groupe O–H porte une charge δ+ marquée (Δχ(O–H) = 1,3) : il est attiré par un doublet non liant d’un O voisin. Les H liés à C (Δχ = 0,3) n’en forment pas.',
        indice: 'Quel atome H porte une charge δ+ ?' } },
    { id: 'energies', titre: 'Des énergies très différentes',
      texte: <>Ordres de grandeur : rompre une liaison covalente O–H coûte environ <strong>460{NB}kJ/mol</strong> ; une liaison hydrogène, environ <strong>20{NB}kJ/mol</strong> ; une interaction de Van der Waals, quelques kJ/mol.</>,
      tache: { type: 'num', q: 'Combien de fois la liaison covalente O–H est-elle plus forte qu’une liaison hydrogène ?', unite: 'fois', vrai: 23, tol: 0.05, affiche: v => nb(v, 0), cs: 2, carnet: 'rapport covalente sur liaison H',
        calcul: () => ['frac(460|20) = 23', 'Une liaison covalente est environ 20 fois plus forte qu’une liaison hydrogène'],
        pieges: [[440, 'On compare par un rapport (division), pas par une différence.', 0.05], [0.043, 'Le rapport est renversé : divisez la plus grande énergie par la plus petite.', 0.05]],
        expl: 'Environ 23 fois : chauffer un liquide sépare les molécules sans casser les liaisons covalentes.', indice: 'Divisez 460 par 20.' } },
    { id: 'chaine', titre: 'Longueur de chaîne et ébullition',
      retenirTitre: 'Interactions entre molécules', retenir: <><CarteInteractions /><ul style={ULS}><li>Van der Waals : toutes les molécules ; liaison hydrogène : H lié à O, N ou F et doublet voisin.</li><li>Énergies : quelques, quelques dizaines, quelques centaines de kJ/mol.</li></ul></>,
      texte: <>Pour faire bouillir un liquide, il faut séparer ses molécules, donc vaincre les interactions entre elles. Voici les températures d’ébullition d’alcanes linéaires (apolaires : seulement Van der Waals). Celle du nonane, C₉H₂₀, est cachée.</>,
      tache: { type: 'qcm', q: 'Quelle température d’ébullition prévoir pour le nonane ?', ordreFixe: true, bonne: 0,
        options: ['Environ 150 °C', 'Environ 100 °C, comme l’eau', 'Environ 125 °C, comme l’octane', 'Environ 250 °C'],
        expl: 'Chaque carbone de plus ajoute environ 25 à 33 °C : environ 150 °C (valeur des tables : 150,8 °C). Une chaîne plus longue offre plus de contacts de Van der Waals.',
        indice: 'De combien augmente la température d’un alcane au suivant ?' } },
    { id: 'ramif', titre: 'Les ramifications',
      texte: <>Ces trois alcanes ont la même formule brute C₅H₁₂ (ce sont des isomères) mais des chaînes plus ou moins <strong>ramifiées</strong>.</>,
      tache: { type: 'qcm', q: 'Pourquoi la température d’ébullition baisse-t-elle avec les ramifications ?', ordreFixe: true, bonne: 1,
        options: ['Les molécules ramifiées sont plus légères', 'Plus compactes, elles ont moins de surface de contact', 'Les ramifications forment des liaisons hydrogène entre elles', 'Les liaisons covalentes y sont plus faibles'],
        expl: 'Même masse molaire, mais une molécule ramifiée est plus compacte (presque sphérique) : moins de surface de contact, interactions de Van der Waals plus faibles, température d’ébullition plus basse.',
        indice: 'Les trois isomères ont la même masse : qu’est-ce qui change ?' } },
    { id: 'hbond', titre: 'L’effet des liaisons hydrogène',
      texte: <>Le butan-1-ol et l’éthoxyéthane ont la même formule brute C₄H₁₀O (et la masse molaire du pentane, presque). Seul le butan-1-ol possède un atome H lié à O. Sa température d’ébullition est cachée.</>,
      tache: { type: 'qcm', q: 'Que prévoir pour la température d’ébullition du butan-1-ol ?', ordreFixe: true, bonne: 3,
        options: ['Proche de celle du pentane, même masse', 'Égale à celle de l’éthoxyéthane, isomère', 'Plus basse que 0 °C, car la molécule est polaire', 'Bien plus élevée, au-dessus de 100 °C'],
        expl: 'Les liaisons hydrogène entre molécules de butan-1-ol s’ajoutent aux interactions de Van der Waals : il faut plus d’énergie pour les séparer. Valeur des tables : 117,7 °C, contre 34,6 °C pour l’éthoxyéthane.',
        indice: 'Quelle interaction supplémentaire le butan-1-ol peut-il former ?' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      retenirTitre: 'Changements d’état', retenir: <><CarteEbullition /><ul style={ULS}><li>Changer d’état, c’est vaincre les interactions entre molécules.</li><li>T éb plus haute : chaîne longue, peu ramifiée, liaisons hydrogène.</li></ul></>,
      texte: <>Vous savez placer les charges partielles d’une liaison, relier la polarité d’une molécule à sa géométrie, reconnaître une liaison hydrogène, comparer les énergies des liaisons et classer des températures d’ébullition. En exploration, comparez dix molécules en 3D ; en défi, trouvez une géométrie ou une polarité à partir du seul schéma de Lewis.</>, tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const nouveauDefi = t => setDefi(d => V.tirageDefi(t, Math.random, d && d.id));
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc < 2
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défis</button></span>;

  // ---------- scènes du parcours ----------
  const b = ch => <div style={{ ...styleBoite, padding: 6 }}>{ch}</div>;
  function sceneGuide() {
    if (parc === 1) {
      if (idE === 'valence') return <Tableau titre="NF₃ : électrons de valence" lignes={[['azote N', '× 1', '5 électrons'], ['fluor F', '× 3', '7 électrons chacun']]} />;
      if (idE === 'lewis' || idE === 'type' || idE === 'geom') return b(<Lewis ent={NF3} maxWidth={340} aria="Schéma de Lewis de NF₃ : l’azote lié à trois atomes de fluor par des liaisons simples, avec leurs doublets non liants." />);
      if (idE === 'vue3d') return b(<><Vue3D ent={NF3} showNL={nlVu} {...o3('NF3')} aria={`Modèle 3D de NF₃ : pyramide à base triangulaire, N au sommet${nlVu ? ', doublet non liant en violet au-dessus' : ''}.`} />
        <div style={{ textAlign: 'center', margin: 6 }}><button onClick={() => setNlVu(v => !v)} aria-pressed={nlVu} style={stylePetitBouton(nlVu, '#6d28d9')}>{nlVu ? 'Masquer' : 'Afficher'} le doublet non liant</button></div></>);
      if (idE === 'double') return b(<Lewis ent={CH2O} maxWidth={340} aria="Schéma de Lewis du méthanal : C lié à deux H par des liaisons simples et à O par une double liaison ; deux doublets non liants sur O." />);
      if (idE === 'meso1') return b(<Mesomerie ion="NO3" formes={1} label="Un schéma de Lewis de l’ion nitrate : N au centre (charge ⊕), une double liaison avec l’O du haut, des liaisons simples avec les deux autres O, qui portent chacun une charge ⊖ et trois doublets non liants." />);
      if (idE === 'meso2') return b(<Mesomerie ion="NO3" formes={3} hybride={false} />);
      if (idE === 'carbonate') return b(<Mesomerie ion="CO3" formes={3} hybride={false} />);
      return b(<Mesomerie ion="NO3" formes={3} hybride />);
    }
    if (idE === 'chi' || idE === 'ch') return b(<ChiBarres atomes={['H', 'C', 'N', 'O', 'F', 'Cl']} surligne={idE === 'chi' ? ['N', 'F'] : ['C', 'H']} maxWidth={420} />);
    if (idE === 'co2') return b(<Vue3D ent={CO2} charges {...o3('CO2')} aria="Modèle 3D du dioxyde de carbone, linéaire : δ+ sur C, δ− sur chaque O." />);
    if (idE === 'nf3') return b(<Vue3D ent={NF3} charges {...o3('NF3')} aria="Modèle 3D de NF₃ avec les charges partielles : δ+ sur N (sommet), δ− sur chacun des trois F (base)." />);
    if (idE === 'choix') return b(<><div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', margin: '4px 0 6px' }}>
      {['CS2', 'CH4', 'CH2Cl2'].map(k => <button key={k} onClick={() => setChoixPol(k)} aria-pressed={choixPol === k} style={stylePetitBouton(choixPol === k, BLEU)}>{E(k).f}</button>)}</div>
      {choixPol ? <Vue3D key={choixPol} ent={E(choixPol)} charges G {...o3(choixPol)} aria={`Modèle 3D de ${E(choixPol).nom} avec G⁺ et G⁻.`} /> : <div style={{ textAlign: 'center', color: KIT.txt2, fontSize: 14, padding: 30 }}>Choisissez une molécule.</div>}</>);
    if (idE === 'liaisonH') return b(<LiaisonsH espece="butanol" montrer={false} />);
    if (idE === 'energies') return b(<Energies />);
    if (idE === 'chaine') return b(<Ebullition serie="chaine" cache="nonane" />);
    if (idE === 'ramif') return b(<Ebullition serie="ramif" />);
    if (idE === 'hbond') return b(<><Ebullition serie="liaisonH" cache="butanol" /><div style={{ marginTop: 6 }}><LiaisonsH espece="ether" /></div></>);
    return b(<><Ebullition serie="liaisonH" /><div style={{ marginTop: 6 }}><LiaisonsH espece="butanol" /></div></>);
  }

  // ---------- défis ----------
  const verifier = () => { const dq = V.diagDefi(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); (defi.genre === 'geom' ? noterA : noterB)(dq.ok); };
  const de = defi ? E(defi.id) : null;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['geom', 'Quelle géométrie ?'], ['pol', 'Polaire ou apolaire ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />{defi.genre === 'geom' ? 'Défi : quelle géométrie ?' : 'Défi : polaire ou apolaire ?'}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>Voici le schéma de Lewis de <strong>{de.nom}</strong> ({de.f}).{defi.genre === 'geom' ? ' Quelle est sa géométrie ?' : ' Électronégativités : H 2,2 ; C 2,5 ; N 3,0 ; O 3,5 ; F 4,0 ; S 2,6 ; Cl 3,0. La molécule est-elle polaire ?'}</div>
    <Choix nom="Votre réponse" valeur={defi.rep} onChange={v => setDefi(d => ({ ...d, rep: v, verifie: false, corr: false }))} options={[['', 'choisir…'], ...(defi.genre === 'geom' ? V.FORMES.map(f => [f, f]) : [['polaire', 'polaire'], ['apolaire', 'apolaire']])]} />
    <IndiceDefi>{defi.genre === 'geom' ? 'Autour de l’atome central : n atomes liés (une double liaison compte pour un) et m doublets non liants. Le type AXₙEₘ donne la géométrie ; seuls les atomes comptent.' : 'D’abord la géométrie (type AXₙEₘ), puis Δχ de chaque liaison (> 0,4 : polarisée), puis G⁺ et G⁻ : confondus ou non ?'}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {V.notationAXE(de)} : géométrie <strong>{de.forme}</strong>.{defi.genre === 'pol' && <> {V.polarite(de).polaire ? 'G⁺ et G⁻ distincts : polaire.' : V.polarite(de).nPolarisees ? 'Liaisons polarisées mais G⁺ et G⁻ confondus : apolaire.' : 'Aucune liaison polarisée : apolaire.'}</>}
    </div>}
  </div>);
  const sceneDefi = defi && <><Lewis ent={de} maxWidth={340} aria={`Schéma de Lewis de ${de.nom} ${de.f}.`} />{defi.verifie && defi.ok && <div style={{ marginTop: 8 }}><Vue3D key={defi.id} ent={de} showNL charges={defi.genre === 'pol'} G={defi.genre === 'pol'} {...o3(defi.id)} aria={`Modèle 3D de ${de.nom} : ${de.forme}.`} /></div>}</>;

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>VSEPR</strong> : modèle qualitatif ; il donne la forme et le sens des écarts d’angle, pas leur valeur exacte. Les angles cités (NF₃ 102°, eau 104,5°) sont des valeurs mesurées arrondies.</li>
      <li><strong>Électronégativités</strong> : valeurs du cours (échelle de Pauling arrondie au dixième), les mêmes que dans la simulation de première générale. Le seuil Δχ &gt; 0,4 pour une liaison polarisée est une convention : la polarisation varie en réalité de façon continue.</li>
      <li><strong>Polarité</strong> : on compare les centres G⁺ et G⁻ des charges partielles, en comptant une charge par liaison polarisée ; c’est un modèle qualitatif (une molécule comme NF₃ est en réalité faiblement polaire, mais polaire).</li>
      <li><strong>Mésomérie</strong> : les formes mésomères sont des écritures ; seul l’hybride existe. Les charges ⊕ et ⊖ dessinées sont des charges formelles.</li>
      <li><strong>Énergies</strong> : ordres de grandeur (liaison covalente O–H ≈ 460 kJ/mol, liaison hydrogène ≈ 20 kJ/mol, Van der Waals quelques kJ/mol).</li>
      <li><strong>Températures d’ébullition</strong> : valeurs des tables sous 1 bar, arrondies au dixième de degré.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Comparez NH₃ et NF₃ : même géométrie ? Où sont G⁺ et G⁻ dans chacune ?</li>
        <li>CO₂ et CS₂ sont toutes deux apolaires : pour la même raison ?</li>
        <li>Pourquoi CH₂Cl₂ est-elle polaire alors que CH₄ ne l’est pas ?</li>
        <li>Mésomérie : comparez le nombre de charges ⊖ dans les formes du nitrate et du carbonate.</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Doublets = électrons de valence divisés par 2 ; octet autour de chaque atome (duet pour H).</li>
        <li>AXₙEₘ → géométrie : linéaire, trigonale plane, coudée, tétraédrique, pyramidale.</li>
        <li>Mésomérie : nitrate et carbonate trigonaux plans, liaisons identiques.</li>
        <li>Liaison polarisée si Δχ &gt; 0,4 ; molécule polaire si G⁺ et G⁻ sont distincts.</li>
        <li>Van der Waals (quelques kJ/mol) &lt; liaison hydrogène (quelques dizaines) &lt; covalente (quelques centaines).</li>
      </ul>)}
    </Section>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleAnim />
      <style>{`
        .vsp1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .vsp1-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
        @media (max-width: 900px) { .vsp1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .vsp1-ex { display: grid; gap: 10px; max-width: 980px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 860px) { .vsp1-ex { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); } }
        /* Téléphone : le choix de la molécule et de la représentation se place juste sous la molécule (puis le tableau des χ, puis les autres réglages) */
        @media (max-width: 859px) {
          .vsp1-ex-g, .vsp1-ex-d { display: contents !important; }
          .vsp1-o1 { order: 1; } .vsp1-o2 { order: 2; } .vsp1-o3 { order: 3; } .vsp1-o4 { order: 4; } .vsp1-o5 { order: 5; }
        }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>De la structure aux propriétés : géométrie, polarité, interactions</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Du <strong>schéma de Lewis</strong> à la <strong>géométrie</strong> (VSEPR) et à la <strong>mésomérie</strong>, puis de l’<strong>électronégativité</strong> à la <strong>polarité</strong> et aux <strong>interactions</strong> entre molécules qui fixent les températures d’ébullition.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {[[1, '1. Lewis, VSEPR et mésomérie'], [2, '2. Polarité et interactions']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{guides[k - 1].etape > 0 ? ` (étape ${guides[k - 1].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`vsp1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'geom' ? suiviA : suiviB} /></div>}</div> : null}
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
