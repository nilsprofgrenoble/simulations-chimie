import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, ORANGE_GUIDE, ARetenir, LigneMesure, IndiceDefi, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./choisirEpaississantModele";
import { SvgRheogramme, SvgMecanisme, FEchelle, FArgile, FNonAssoc, FAssoc, FChoix } from "./ChoisirEpaississantSchemas";

// ====================================================
//  SIM 397 — CHOISIR UN ÉPAISSISSANT (BTS MDC, Formulation › Propriétés rhéologiques)
//  Capacités visées (jamais affichées à l'élève) : expliquer le mode d'action des additifs rhéologiques (épaississants inorganiques, organiques
//  non associatifs, associatifs et associants) ; expliquer le choix d'un additif rhéologique selon le comportement attendu ;
//  mettre en œuvre des méthodes de contrôle de la rhéologie (viscosimétrie : Brookfield, Stormer, cône-plan ICI).
//  Modèle QUALITATIF : choisirEpaississantModele.js. Les associatifs (HASE, HEUR) sont approfondis dans la simulation 100.
// ====================================================

const SIM_ID = 397, CLE_GUIDE = 'choisir-epaississant-guide-v1';
declarerDefis(SIM_ID, [['identifier', 'Identifier la famille d’un épaississant inconnu'], ['cible', 'Respecter un cahier des charges avec deux épaississants']]);

const NB = ' ';
const fr = (v, d = 1) => v.toFixed(d).replace('.', ',');
const milliers = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
const txtBrook = L => `${milliers(L.brook)} mPa·s`;
const txtKU = L => (L.ku === null ? `< ${M.KU_MIN} KU (trop fluide)` : L.ku === Infinity ? `> ${M.KU_MAX} KU (hors échelle)` : `${L.ku} KU`);
const txtICI = L => `${fr(L.ici, 2)} Pa·s`;
const puces = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const liste = { margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 };
const selectStyle = { width: '100%', minHeight: 42, padding: '6px 8px', borderRadius: 10, border: `1.5px solid ${KIT.bord}`, fontSize: 15, background: 'white', color: KIT.txt };
const libelle = { display: 'block', fontSize: 13.5, fontWeight: 700, color: KIT.txt2, margin: '0 0 3px' };
const mk = (pos, bonne, ...autres) => ({ ordreFixe: true, bonne: pos, options: [...autres.slice(0, pos), bonne, ...autres.slice(pos)] });

// Essais du parcours : produit, dose, pH (toutes les lectures viennent du modèle)
const ESSAIS = {
  base: { nom: 'peinture aqueuse de base', m: [], pH: 9, milieu: 'aqueux', couleur: '#64748b' },
  hec: { nom: 'HEC 0,5 %', m: [{ id: 'hec', d: 0.5 }], pH: 9, milieu: 'aqueux', couleur: M.produit('hec').couleur },
  ase6: { nom: 'ASE 0,5 % à pH 6', m: [{ id: 'ase', d: 0.5 }], pH: 6, milieu: 'aqueux', couleur: '#a855f7' },
  ase9: { nom: 'ASE 0,5 % à pH 9', m: [{ id: 'ase', d: 0.5 }], pH: 9, milieu: 'aqueux', couleur: M.produit('ase').couleur },
  heur: { nom: 'HEUR 1,0 %', m: [{ id: 'heur', d: 1.0 }], pH: 9, milieu: 'aqueux', couleur: M.produit('heur').couleur },
  hase: { nom: 'HASE 0,5 % à pH 9', m: [{ id: 'hase', d: 0.5 }], pH: 9, milieu: 'aqueux', couleur: M.produit('hase').couleur },
  laque: { nom: 'laque solvant de base', m: [], pH: 9, milieu: 'solvant', couleur: '#a16207' },
  argile: { nom: 'laque + argile modifiée 0,5 %', m: [{ id: 'argile', d: 0.5 }], pH: 9, milieu: 'solvant', couleur: M.produit('argile').couleur },
};
const LEC = Object.fromEntries(Object.entries(ESSAIS).map(([k, e]) => [k, M.lectures(e.m, e.pH, e.milieu)]));
const courbeDe = (k, o = {}) => ({ id: k, nom: ESSAIS[k].nom, couleur: ESSAIS[k].couleur, f: g => M.viscosite(ESSAIS[k].m, g, ESSAIS[k].pH, ESSAIS[k].milieu), ...o });
const GUIDE_V = 0.40, GUIDE_E = 80e-6, GUIDE_G = M.gradientFilm(GUIDE_V, GUIDE_E);
const CIBLE = M.CIBLE_GUIDE;

function TableLectures({ cles }) {
  const th = { textAlign: 'right', padding: '3px 6px', borderBottom: `1px solid ${KIT.bord}`, fontSize: 12.5 };
  return <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', fontSize: 13.5, color: KIT.txt, width: '100%' }}>
    <thead><tr><th style={{ ...th, textAlign: 'left' }}>Peinture</th><th style={th}>Brookfield</th><th style={th}>Stormer</th><th style={th}>Cône-plan ICI</th></tr></thead>
    <tbody>{cles.map(k => <tr key={k}><td style={{ padding: '3px 6px', color: ESSAIS[k].couleur, fontWeight: 700 }}>{ESSAIS[k].nom}</td>
      <td style={{ textAlign: 'right', padding: '3px 6px' }}>{txtBrook(LEC[k])}</td><td style={{ textAlign: 'right', padding: '3px 6px' }}>{txtKU(LEC[k])}</td><td style={{ textAlign: 'right', padding: '3px 6px' }}>{txtICI(LEC[k])}</td></tr>)}</tbody>
  </table></div>;
}
function Conformite({ L, c }) {
  const k = M.conforme(L, c), ok = (b, t) => <LigneMesure nom={t} valeur={b ? 'conforme' : 'non conforme'} couleur={b ? '#15803d' : '#b91c1c'}/>;
  return <>
    <LigneMesure nom="Brookfield (10 tr/min)" valeur={txtBrook(L)}/>{ok(k.brook, `cible : ${c.brookMax ? `${milliers(c.brookMin)} à ${milliers(c.brookMax)}` : `au moins ${milliers(c.brookMin)}`} mPa·s`)}
    <LigneMesure nom="Stormer" valeur={txtKU(L)}/>{ok(k.ku, `cible : ${c.kuMin} à ${c.kuMax} KU`)}
    <LigneMesure nom="Cône-plan ICI" valeur={txtICI(L)}/>{ok(k.ici, `cible : ${c.iciMax ? `${fr(c.iciMin, 2)} à ${fr(c.iciMax, 2)}` : `au moins ${fr(c.iciMin, 2)}`} Pa·s`)}
  </>;
}
function CurseurDose({ id, lab, val, set, max, pas, coul }) {
  return <div style={{ marginTop: 6 }}><label htmlFor={id} style={libelle}>{lab} : {fr(val, 2)} %</label>
    <input id={id} type="range" min="0" max={max} step={pas} value={val} onChange={ev => set(parseFloat(ev.target.value))} aria-label={lab} style={{ width: '100%', accentColor: coul }}/></div>;
}

export function SimulationChoisirEpaississant() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [mes, setMes] = useState({});
  const [cis, setCis] = useState(false);
  const [combi, setCombi] = useState({ h: 0.5, a: 0.2 });
  const [ex, setEx] = useState({ milieu: 'aqueux', a: 'heur', da: 1.0, b: 'ase', db: 0.3, pH: 9, cis: false });
  const [ouv, setOuv] = useState({});
  const [suiviI, noterI] = useCompteurDefi(), [suiviC, noterC] = useCompteurDefi();
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('identifier');
  const enGuide = mode === 'guide', enExplore = mode === 'explore', enDefi = mode === 'defi';
  const bascule = k => setOuv(o => ({ ...o, [k]: !o[k] }));
  const IDS = ['gradient', 'appareils', 'hec', 'hec-q', 'ase', 'ase-q', 'heur', 'heur-q', 'hase', 'hase-q', 'argile', 'argile-q', 'choix-q', 'combi', 'bilan'];
  const etape = Math.min(guide.etape, IDS.length - 1), sc = IDS[etape];
  const apres = id => etape >= IDS.indexOf(id);
  // un essai est « fait » s'il a été mesuré, ou si son étape est déjà passée (reprise sur un autre appareil)
  const fait = k => !!mes[k] || ((k === 'argile' || k === 'laque') && apres('argile-q')) || (k === 'hec' && apres('hec-q')) || ((k === 'ase6' || k === 'ase9') && apres('ase-q')) || (k === 'heur' && apres('heur-q')) || (k === 'hase' && apres('hase-q'));
  const mesurer = k => setMes(s => ({ ...s, [k]: true }));
  const Lc = M.lecturesCombi(combi.h, combi.a);

  const ETAPES = [
    { titre: 'Quel gradient sous le rouleau ?',
      texte: <>Une peinture subit des <strong>gradients de vitesse</strong> très différents selon le moment : presque rien au repos dans le pot, beaucoup sous le rouleau. Le gradient vaut γ̇ = <Frac haut="v" bas="e"/>, où v est la vitesse du rouleau par rapport au mur et e l’épaisseur du film de peinture. On passe le rouleau à v = {fr(GUIDE_V, 2)} m/s sur un film de e = 80 µm.</>,
      tache: { type: 'num', q: 'Gradient de vitesse γ̇ dans le film', unite: 's⁻¹', vrai: GUIDE_G, tol: 0.03, cs: 2, affiche: v => milliers(Math.round(v)),
        calcul: () => ['Conversion : e = 80 µm = 80 × 10^(−6) m.', `γ̇ = frac(v|e) = frac(${fr(GUIDE_V, 2)}|80 × 10^(−6)) = ${milliers(Math.round(GUIDE_G))} s⁻¹.`],
        pieges: [[GUIDE_V / 80, 'Vous n’avez pas converti e en mètres : 80 µm = 80 × 10⁻⁶ m.'], [GUIDE_V / 80e-3, 'Attention : 1 µm = 10⁻⁶ m (et non 10⁻³ m).']],
        indice: 'Convertissez e en mètres (1 µm = 10⁻⁶ m), puis divisez v par e.',
        expl: `Environ ${milliers(Math.round(GUIDE_G))} s⁻¹ : sous le rouleau, la peinture est cisaillée des milliers de fois plus vite qu’au repos, où le gradient est inférieur à 1 s⁻¹. La zone rouge de l’échelle montre ce gradient.` } },
    { titre: 'Trois viscosimètres, trois gradients',
      texte: <>Les fiches techniques donnent trois mesures, chacune à un gradient différent : le <strong>Brookfield</strong> à 10 tr/min (vers 2 s⁻¹, en mPa·s), le <strong>Stormer</strong> (vers 100 s⁻¹, en unités Krebs, KU) et le <strong>cône-plan ICI</strong> (10 000 s⁻¹, en Pa·s). Sous le rouleau, le gradient vaut environ {milliers(Math.round(GUIDE_G))} s⁻¹.</>,
      tache: { type: 'qcm', q: 'Quel viscosimètre renseigne sur la peinture sous le rouleau ?', ...mk(2, 'Le cône-plan ICI',
        'Le Brookfield à 10 tr/min', 'Le Stormer, en unités Krebs', 'Aucun : il faut l’appliquer au mur'),
        indice: 'Comparez le gradient sous le rouleau aux gradients des trois appareils.',
        expl: 'Le cône-plan ICI mesure à 10 000 s⁻¹, l’ordre de grandeur du gradient sous le rouleau ou le pinceau : il renseigne sur le garnissant (épaisseur du film déposé) et l’effort d’application. Le Brookfield renseigne sur le repos (stockage, sédimentation), le Stormer sur la consistance dans le pot.' } },
    { titre: 'Un cellulosique : la HEC',
      retenirTitre: 'Un gradient par usage', retenir: <>
        <FEchelle/>
        <ul style={puces}>
          <li>Repos (stockage, coulure) : <strong>Brookfield</strong> ; pot (mélange, prise de l’outil) : <strong>Stormer</strong> (KU) ; application : <strong>cône-plan ICI</strong>.</li>
          <li>Une seule mesure ne suffit pas à décrire un épaississant.</li>
        </ul></>,
      texte: <>La peinture de base, en phase aqueuse (latex, pigments, charges, sans épaississant), est très fluide. Ajoutez 0,5 % d’<strong>hydroxyéthylcellulose</strong> (HEC), un épaississant organique dérivé de la cellulose, et mesurez aux trois viscosimètres. La courbe grise en tirets est celle de la peinture de base.</>,
      tache: { type: 'action', ok: fait('hec'), label: 'Ajouter la HEC et mesurer', faire: () => mesurer('hec'), consigne: 'Mesurer la peinture à la HEC aux trois viscosimètres' } },
    { titre: 'Comment agit la HEC ?',
      texte: <>La HEC donne {txtBrook(LEC.hec)} au Brookfield, contre {txtBrook(LEC.base)} sans épaississant, et {txtKU(LEC.hec)} au Stormer ; au cône-plan, {txtICI(LEC.hec)} : elle épaissit surtout au repos et dans le pot. Regardez la loupe au repos, puis sous cisaillement.</>,
      tache: { type: 'qcm', q: 'Comment la HEC épaissit-elle l’eau de la peinture ?', ...mk(3, 'Ses longues chaînes hydratées s’emmêlent',
        'Elle forme un réseau de plaquettes minérales', 'Elle ne gonfle qu’après neutralisation à pH 9', 'Ses bouts hydrophobes s’accrochent au latex'),
        indice: 'Que montre la loupe au repos ? La HEC est un polymère.',
        expl: 'La HEC est un épaississant non associatif : ses très longues chaînes, entourées d’eau, occupent un grand volume et s’enchevêtrent. Sous cisaillement, elles s’étirent dans le sens de l’écoulement : la viscosité baisse (comportement rhéofluidifiant), et elle reste faible à haut gradient. Elle ne dépend pas du pH. Les HEC de très grande masse molaire peuvent favoriser les éclaboussures au rouleau.' } },
    { titre: 'Un acrylique : l’ASE',
      texte: <>L’<strong>ASE</strong> (« alkali swellable emulsion ») est livré en émulsion liquide, acide : ses chaînes portent des groupes –COOH. Mesurez d’abord la peinture avec 0,5 % d’ASE à pH 6, puis neutralisez-la (ajout d’une base, pH 9) et mesurez de nouveau.</>,
      tache: { type: 'action', ok: fait('ase6') && fait('ase9'), label: fait('ase6') ? 'Neutraliser à pH 9 et mesurer' : 'Ajouter l’ASE (pH 6) et mesurer', faire: () => mesurer(fait('ase6') ? 'ase9' : 'ase6'), consigne: 'Mesurer à pH 6, puis à pH 9' } },
    { titre: 'Le rôle du pH',
      texte: <>À pH 6, l’ASE ne change presque rien : {txtBrook(LEC.ase6)} au Brookfield. À pH 9, on lit {txtBrook(LEC.ase9)}.</>,
      tache: { type: 'qcm', q: 'Pourquoi l’ASE n’épaissit-il qu’une fois neutralisé ?', ...mk(1, 'Les –COO⁻ formés se repoussent : la chaîne gonfle',
        'La base fait précipiter l’ASE en fines plaquettes', 'Les –COOH s’accrochent alors aux grains de latex', 'La neutralisation chauffe et évapore une partie de l’eau'),
        indice: 'Que deviennent les groupes –COOH dans une solution basique ?',
        expl: 'En milieu acide, les chaînes restent repliées en pelotes (liaisons hydrogène entre groupes carboxyle). En milieu basique, les groupes –COOH deviennent –COO⁻ : ces charges de même signe se repoussent, la chaîne se déploie et occupe beaucoup plus de volume. L’ASE est un épaississant non associatif : il agit surtout à bas gradient (effet « gel ») et dépend du pH ; un choc de pH acide le fait retomber.' } },
    { titre: 'Un associatif : le HEUR',
      retenirTitre: 'Non associatifs : HEC et ASE', retenir: <>
        <FNonAssoc/>
        <ul style={puces}>
          <li><strong>HEC</strong> (cellulosique) : longues chaînes hydratées enchevêtrées, indépendante du pH.</li>
          <li><strong>ASE</strong> (acrylique) : se déploie quand on neutralise ses –COOH (pH supérieur à 7) ; il dépend du pH.</li>
          <li>Tous deux épaississent surtout à bas gradient, presque pas à haut gradient.</li>
        </ul></>,
      texte: <>Le <strong>HEUR</strong> (polyuréthane modifié hydrophobe) est un épaississant <strong>associatif</strong> : ses chaînes, courtes, portent à chaque bout un groupe hydrophobe. Ajoutez 1,0 % de HEUR à la peinture de base et mesurez.</>,
      tache: { type: 'action', ok: fait('heur'), label: 'Ajouter le HEUR et mesurer', faire: () => mesurer('heur'), consigne: 'Mesurer la peinture au HEUR aux trois viscosimètres' } },
    { titre: 'Pourquoi le HEUR tient-il à haut gradient ?',
      texte: <>Le HEUR donne {txtBrook(LEC.heur)} au Brookfield, mais {txtICI(LEC.heur)} au cône-plan : c’est la plus forte valeur ICI du tableau. Sa courbe est presque plate (quasi newtonienne). Regardez la loupe.</>,
      tache: { type: 'qcm', q: 'Pourquoi le HEUR garde-t-il une viscosité élevée sous le rouleau ?', ...mk(2, 'Ses bouts hydrophobes relient les grains de latex',
        'Ses chaînes sont bien plus longues que celles de la HEC', 'Il forme des plaquettes qui s’alignent sous le rouleau', 'Il ne porte aucune charge électrique dans l’eau'),
        indice: 'Dans la loupe, à quoi s’accrochent les petits rectangles orange (groupes hydrophobes) ?',
        expl: 'Les groupes hydrophobes du HEUR s’accrochent aux grains de latex (liaison associative) et se regroupent entre eux en micelles (liaison auto-associante). Les chaînes relient ainsi les grains en un réseau dont les liaisons se défont et se refont très vite : il résiste en partie même à 10 000 s⁻¹. Ses chaînes sont courtes : il s’étire peu, d’où une courbe presque plate. Son efficacité dépend donc aussi du liant.' } },
    { titre: 'Un associatif sensible au pH : le HASE',
      texte: <>Le <strong>HASE</strong> (« hydrophobically modified alkali swellable emulsion ») est un ASE dont certaines chaînes latérales se terminent par un groupe hydrophobe. Ajoutez 0,5 % de HASE à la peinture neutralisée (pH 9) et mesurez.</>,
      tache: { type: 'action', ok: fait('hase'), label: 'Ajouter le HASE et mesurer', faire: () => mesurer('hase'), consigne: 'Mesurer la peinture au HASE aux trois viscosimètres' } },
    { titre: 'Comment agit le HASE ?',
      texte: <>Le HASE donne {txtBrook(LEC.hase)} au Brookfield, {txtKU(LEC.hase)} au Stormer (la plus forte valeur du tableau) et {txtICI(LEC.hase)} au cône-plan : plus que l’ASE, moins que le HEUR. Comme l’ASE, il n’épaissit presque pas à pH 6. Regardez la loupe.</>,
      tache: { type: 'qcm', q: 'Comment le HASE épaissit-il la peinture ?', ...mk(1, 'Il gonfle à pH basique et s’accroche au latex',
        'Il gonfle seulement, sans s’accrocher au latex', 'Ses chaînes cellulosiques s’enchevêtrent dans l’eau', 'Il forme un réseau de plaquettes minérales'),
        indice: 'Le HASE combine deux mécanismes que vous avez déjà vus : lesquels ?',
        expl: 'Le HASE cumule les deux mécanismes : sa chaîne acrylique se déploie quand on neutralise ses –COOH (comme l’ASE), et ses groupes hydrophobes s’associent au latex et entre eux (comme le HEUR). Il épaissit fortement à bas et moyen gradient, un peu à haut gradient, et dépend du pH. Son réseau associatif ne se reforme pas instantanément après cisaillement : le HASE donne souvent un comportement thixotrope (voir la simulation « Épaississants associatifs »).' } },
    { titre: 'Et en phase solvant ?',
      retenirTitre: 'Associatifs : HEUR et HASE', retenir: <>
        <FAssoc/>
        <ul style={puces}>
          <li>Groupe hydrophobe + latex : liaison <strong>associative</strong> ; groupe hydrophobe + groupe hydrophobe : liaison <strong>auto-associante</strong> (micelle).</li>
          <li><strong>HEUR</strong> : quasi newtonien, fort au cône-plan ICI. <strong>HASE</strong> : associatif et dépendant du pH, fort au Stormer.</li>
        </ul></>,
      texte: <>Les épaississants précédents agissent dans l’eau. Une <strong>laque en phase solvant</strong> (résine alkyde dans un solvant organique) s’épaissit avec des épaississants <strong>minéraux</strong> : ici une <strong>argile modifiée</strong> (bentonite rendue organophile pour se disperser dans le solvant, avec un activateur polaire). Ajoutez 0,5 % d’argile modifiée à la laque de base et mesurez.</>,
      tache: { type: 'action', ok: fait('argile'), label: 'Ajouter l’argile modifiée et mesurer', faire: () => { mesurer('laque'); mesurer('argile'); }, consigne: 'Mesurer la laque épaissie aux trois viscosimètres' } },
    { titre: 'Pourquoi surtout au repos ?',
      texte: <>Au Brookfield, la laque passe de {txtBrook(LEC.laque)} à {txtBrook(LEC.argile)} avec l’argile modifiée ; au cône-plan, de {txtICI(LEC.laque)} à {txtICI(LEC.argile)} seulement. Regardez les plaquettes au repos, puis sous cisaillement.</>,
      tache: { type: 'qcm', q: 'Pourquoi l’argile modifiée épaissit-elle au repos, mais presque pas sous le rouleau ?', ...mk(0, 'Les liaisons entre ses plaquettes rompent quand on cisaille',
        'Ses plaquettes se dissolvent dans le solvant dès qu’on agite', 'Elle ne gonfle qu’à pH élevé, comme un acrylique', 'Ses plaquettes s’accrochent au latex par des bouts hydrophobes'),
        indice: 'Basculez la loupe entre « Au repos » et « Cisaillement » : que deviennent les liaisons entre plaquettes (points orange) ?',
        expl: 'Au repos, les plaquettes d’argile se lient entre elles par des liaisons hydrogène et s’organisent en « château de cartes » qui piège le solvant : forte viscosité au repos et seuil d’écoulement. Ces liaisons sont fragiles : le cisaillement les rompt et les plaquettes s’alignent (comportement rhéofluidifiant). Au repos, elles se reforment peu à peu : le comportement est aussi thixotrope. Des argiles non modifiées (attapulgite, hectorite) servent aussi en phase aqueuse, surtout contre la sédimentation.' } },
    { titre: 'Choisir pour un vernis',
      retenirTitre: 'Minéral : l’argile modifiée', retenir: <>
        <FArgile/>
        <ul style={puces}>
          <li>En phase solvant, les plaquettes se lient par <strong>liaisons hydrogène</strong> en un réseau qui piège le solvant : forte viscosité <strong>au repos</strong>, seuil d’écoulement.</li>
          <li>Le cisaillement rompt ces liaisons, qui se reforment au repos : rhéofluidifiant et <strong>thixotrope</strong>.</li>
        </ul></>,
      texte: <>Un vernis aqueux pour boiseries doit se <strong>tendre</strong> parfaitement : les traces du pinceau doivent s’effacer juste après l’application, ce qui demande une peinture sans seuil d’écoulement et peu visqueuse au repos. Il doit aussi déposer un film assez épais (garnissant). Comparez les lignes du tableau en phase aqueuse.</>,
      tache: { type: 'qcm', q: 'Quel épaississant choisir en priorité pour ce vernis ?', ...mk(3, 'Le HEUR, quasi newtonien',
        'L’ASE neutralisé, à fort effet gel', 'Le HASE, le plus fort au Stormer', 'La HEC, très visqueuse au repos'),
        indice: 'Le tendu demande une viscosité modérée au repos, sans seuil ; le garnissant, une viscosité élevée au cône-plan.',
        expl: 'Le HEUR, quasi newtonien et sans seuil, laisse les traces s’effacer (bon tendu) et donne la plus forte viscosité ICI (bon garnissant). L’ASE, le HASE et la HEC, bien plus visqueux au repos, figeraient davantage les traces du pinceau.' } },
    { titre: 'Respecter un cahier des charges',
      texte: <>Retour en phase aqueuse. Cahier des charges d’une {CIBLE.nom} : au moins {milliers(CIBLE.brookMin)} mPa·s au Brookfield (pas de dépôt au stockage), {CIBLE.kuMin} à {CIBLE.kuMax} KU au Stormer (bonne prise au rouleau) et au moins {fr(CIBLE.iciMin, 2)} Pa·s au cône-plan (garnissant). Aucun épaississant seul ne suffit : combinez le HEUR et l’ASE (pH 9) avec les deux curseurs.</>,
      tache: { type: 'action', ok: M.toutConforme(Lc, CIBLE), consigne: 'Régler les deux doses pour que les trois mesures soient conformes' } },
    { titre: 'Le bilan',
      retenirTitre: 'Choisir selon le comportement attendu', retenir: <>
        <FChoix/>
        <ul style={puces}>
          <li>Chaque besoin se joue à un <strong>gradient</strong> : on lit le bon viscosimètre.</li>
          <li>En phase aqueuse, on combine souvent un épaississant de <strong>bas gradient</strong> (ASE, HASE) et un de <strong>haut gradient</strong> (HEUR) ; en phase solvant, on utilise surtout des épaississants minéraux (argile modifiée).</li>
        </ul></>,
      texte: <>Vous savez relier les usages d’une peinture aux gradients de vitesse et aux trois viscosimètres, expliquer le mode d’action des épaississants organiques non associatifs (HEC, ASE), associatifs (HEUR, HASE) et minéraux (argile modifiée, en phase solvant), et choisir ou combiner des épaississants selon un cahier des charges. Les associatifs HASE et HEUR sont approfondis dans la simulation « Épaississants associatifs ».</> },
  ];

  // ---------- scène du parcours ----------
  const prodEtape = { argile: 'argile', 'argile-q': 'argile', hec: 'hec', 'hec-q': 'hec', ase: 'ase', 'ase-q': 'ase', heur: 'heur', 'heur-q': 'heur', hase: 'hase', 'hase-q': 'hase' }[sc];
  const enSolvant = sc === 'argile' || sc === 'argile-q';
  const cleCourbes = (enSolvant ? ['argile'] : ['hec', 'ase6', 'ase9', 'heur', 'hase']).filter(k => fait(k));
  const cleTable = ['base', ...['hec', 'ase6', 'ase9', 'heur', 'hase'].filter(k => fait(k)), ...(fait('argile') ? ['laque', 'argile'] : [])];
  const courbesGuide = sc === 'combi' || sc === 'bilan'
    ? [courbeDe('base', { tirets: true, fin: true }), { id: 'combi', nom: `HEUR ${fr(combi.h, 2)} % + ASE ${fr(combi.a, 2)} %`, couleur: '#0f766e', f: g => M.viscosite([{ id: 'heur', d: combi.h }, { id: 'ase', d: combi.a }], g, 9), etiquette: true }]
    : apres('hec') ? [courbeDe(enSolvant ? 'laque' : 'base', { tirets: true, fin: true }), ...cleCourbes.map(k => courbeDe(k, { pale: prodEtape && !k.startsWith(prodEtape), etiquette: !prodEtape || k.startsWith(prodEtape) }))] : [];
  const cadre = actif => actif ? { outline: `3px dashed ${ORANGE_GUIDE}`, outlineOffset: 3, borderRadius: 10 } : {};
  const phLoupe = sc === 'ase' ? (fait('ase9') ? 9 : 6) : 9;
  const sceneGuide = enGuide && <div className="ce-main">
    <div style={{ ...styleBoite, ...cadre(['gradient', 'appareils', 'heur-q', 'combi'].includes(sc)) }}>
      <SvgRheogramme courbes={courbesGuide} appareils={apres('appareils')} marque={sc === 'gradient' ? null : apres('appareils') && etape <= 1 ? GUIDE_G : null}/>
    </div>
    {prodEtape && <div style={{ ...styleBoite, ...cadre(sc.endsWith('-q')) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: KIT.txt }}>Loupe : {M.produit(prodEtape).court}</span>
        <span style={{ display: 'flex', gap: 4 }}>{[[false, 'Au repos'], [true, 'Cisaillement']].map(([v, t]) => <button key={t} type="button" aria-pressed={cis === v} onClick={() => setCis(v)} style={stylePetitBouton(cis === v, '#0f766e')}>{t}</button>)}</span>
      </div>
      <SvgMecanisme id={prodEtape} cisaille={cis} pH={phLoupe}/>
    </div>}
    {apres('hec') && sc !== 'combi' && sc !== 'bilan' && cleTable.length > 1 && <div style={{ ...styleBoite, ...cadre(sc === 'choix-q') }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Mesures</div>
      <TableLectures cles={cleTable}/>
    </div>}
    {(sc === 'combi' || sc === 'bilan') && <div style={{ ...styleBoite, ...cadre(sc === 'combi') }}>
      <CurseurDose id="ce-h" lab="HEUR" val={combi.h} set={v => setCombi(c => ({ ...c, h: v }))} max={2} pas={0.1} coul={M.produit('heur').couleur}/>
      <CurseurDose id="ce-a" lab="ASE (pH 9)" val={combi.a} set={v => setCombi(c => ({ ...c, a: v }))} max={1} pas={0.05} coul={M.produit('ase').couleur}/>
      <div style={{ fontSize: 13, color: KIT.txt2, margin: '4px 0' }}>Le HEUR agit surtout à haut gradient, l’ASE surtout à bas gradient.</div>
      <Conformite L={Lc} c={CIBLE}/>
    </div>}
  </div>;

  // ---------- défis ----------
  const nouveauDefi = kind => setDefi(kind === 'identifier' ? { kind, ...M.tirageIdentifier(), v: '', verifie: false } : { kind, ...M.tirageCible(), verifie: false });
  const changerMode = md => { if (md === 'defi' && !defi) nouveauDefi(typeDefi); setMode(md); };
  const choisirDefi = tp => { setTypeDefi(tp); nouveauDefi(tp); };
  const verifier = () => {
    let ok;
    if (defi.kind === 'identifier') { ok = defi.v === defi.id; noterI(ok); }
    else { ok = M.toutConforme(M.lecturesCombi(defi.dh, defi.da), defi); noterC(ok); }
    setDefi(d => ({ ...d, verifie: true, ok }));
  };
  const ligneDefi = (t, L) => <tr><td style={{ padding: '3px 6px', fontWeight: 700 }}>{t}</td><td style={{ textAlign: 'right', padding: '3px 6px' }}>{txtBrook(L)}</td><td style={{ textAlign: 'right', padding: '3px 6px' }}>{txtKU(L)}</td><td style={{ textAlign: 'right', padding: '3px 6px' }}>{txtICI(L)}</td></tr>;
  const voletDefi = defi && <div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['identifier', 'Identifier'], ['cible', 'Cahier des charges']].map(([tp, l]) => <button key={tp} onClick={() => choisirDefi(tp)} aria-pressed={defi.kind === tp} style={stylePetitBouton(defi.kind === tp, '#7c3aed')}>{l}</button>)}
    </div>
    {defi.kind === 'identifier' && <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : de quelle famille est cet épaississant ?</div>
      <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6, marginBottom: 6 }}>Un fournisseur envoie un échantillon d’épaississant pour peinture en phase aqueuse, sans étiquette. On l’ajoute à la peinture de base (la base seule donne {txtBrook(LEC.base)}, {txtKU(LEC.base)}, {txtICI(LEC.base)}) et on mesure à pH 6 puis à pH 9.</div>
      <div style={{ overflowX: 'auto' }}><table style={{ borderCollapse: 'collapse', fontSize: 13.5, color: KIT.txt, width: '100%' }}>
        <thead><tr><th style={{ textAlign: 'left', padding: '3px 6px' }}>pH</th><th style={{ textAlign: 'right', padding: '3px 6px' }}>Brookfield</th><th style={{ textAlign: 'right', padding: '3px 6px' }}>Stormer</th><th style={{ textAlign: 'right', padding: '3px 6px' }}>Cône-plan ICI</th></tr></thead>
        <tbody>{ligneDefi('pH 6', defi.ph6)}{ligneDefi('pH 9', defi.ph9)}</tbody></table></div>
      <label htmlFor="ce-v" style={{ ...libelle, marginTop: 8 }}>Famille de l’épaississant</label>
      <select id="ce-v" value={defi.v} onChange={ev => setDefi(d => ({ ...d, v: ev.target.value, verifie: false }))} style={selectStyle}>
        <option value="">Choisir…</option>{M.produitsDuMilieu('aqueux').map(p => <option key={p.id} value={p.id}>{p.court} : {p.famille}</option>)}</select>
      <IndiceDefi cache={false}>Si le pH change beaucoup les mesures, c’est un acrylique (ASE ou HASE) : le HASE, associatif, garde plus de viscosité au cône-plan. Sinon, comparez la lecture Brookfield à la lecture au cône-plan convertie en mPa·s (1 Pa·s = 1 000 mPa·s) : quelques dizaines de fois plus au repos signalent des chaînes enchevêtrées (non associatif) ; moins de 15, un réseau associatif, presque plat.</IndiceDefi>
    </>}
    {defi.kind === 'cible' && <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {defi.nom}</div>
      <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6, marginBottom: 6 }}>Réglez les doses de HEUR et d’ASE (peinture neutralisée à pH 9) pour respecter les trois mesures du cahier des charges.</div>
      <CurseurDose id="ce-dh" lab="HEUR" val={defi.dh} set={v => setDefi(d => ({ ...d, dh: v, verifie: false }))} max={2} pas={0.1} coul={M.produit('heur').couleur}/>
      <CurseurDose id="ce-da" lab="ASE (pH 9)" val={defi.da} set={v => setDefi(d => ({ ...d, da: v, verifie: false }))} max={1} pas={0.05} coul={M.produit('ase').couleur}/>
      <div style={{ marginTop: 6 }}><Conformite L={M.lecturesCombi(defi.dh, defi.da)} c={defi}/></div>
      <IndiceDefi cache={false}>Le cône-plan dépend surtout du HEUR ; le Brookfield surtout de l’ASE ; le Stormer des deux. Réglez d’abord le HEUR pour le cône-plan, puis l’ASE pour le Brookfield, et corrigez le Stormer.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
      <button id="ce-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.kind)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>
      {defi.ok ? '✓ Correct. ' : '✗ Pas tout à fait. '}
      {defi.kind === 'identifier' && <>C’était {M.produit(defi.id).nom} ({M.produit(defi.id).famille}) : {M.produit(defi.id).mode}.</>}
      {defi.kind === 'cible' && !defi.ok && <>Une mesure au moins sort du cahier des charges : ajustez les doses.</>}
      {defi.kind === 'cible' && defi.ok && <>Les trois mesures sont conformes.</>}
    </div>}
  </div>;

  const finParcours = <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, '#7c3aed')}><Pic n="target"/>Défis</button>
  </span>;

  // ---------- exploration ----------
  const aq = ex.milieu === 'aqueux', listeEx = M.produitsDuMilieu(ex.milieu);
  const melEx = [{ id: ex.a, d: ex.da }, ...(aq && ex.b !== 'aucun' ? [{ id: ex.b, d: ex.db }] : [])];
  const Lex = M.lectures(melEx, ex.pH, ex.milieu);
  const majEx = f => setEx(x => ({ ...x, ...f }));
  const changerMilieu = mi => { const p0 = M.produitsDuMilieu(mi)[mi === 'aqueux' ? 2 : 0]; majEx({ milieu: mi, a: p0.id, da: p0.dref, b: mi === 'aqueux' ? 'ase' : 'aucun', db: 0.3 }); };
  const courbesEx = [{ id: 'base', nom: 'base', couleur: '#64748b', tirets: true, fin: true, f: g => M.viscosite([], g, ex.pH, ex.milieu) },
    { id: 'mel', nom: aq ? 'peinture épaissie' : 'laque épaissie', couleur: '#0f766e', etiquette: true, f: g => M.viscosite(melEx, g, ex.pH, ex.milieu) }];
  const reglagesEx = enExplore && <div style={styleBoite}>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Réglages</div>
    <div style={{ fontSize: 13, color: KIT.txt2, marginBottom: 6 }}>Un ou deux épaississants dans la peinture de base ; leurs effets s’ajoutent.</div>
    <label htmlFor="ce-xm" style={libelle}>Milieu</label>
    <select id="ce-xm" value={ex.milieu} onChange={ev => changerMilieu(ev.target.value)} style={selectStyle}>{Object.entries(M.MILIEUX).map(([k, v]) => <option key={k} value={k}>{v.nom}</option>)}</select>
    <label htmlFor="ce-xa" style={{ ...libelle, marginTop: 6 }}>Épaississant {aq ? '1' : ''}</label>
    <select id="ce-xa" value={ex.a} onChange={ev => majEx({ a: ev.target.value, da: M.produit(ev.target.value).dref })} style={selectStyle}>{listeEx.map(p => <option key={p.id} value={p.id}>{p.court} : {p.famille}</option>)}</select>
    <CurseurDose id="ce-xda" lab={`Dose ${/^[aeiouyéè]/i.test(M.produit(ex.a).court) ? 'd’' : 'de '}${M.produit(ex.a).court}`} val={ex.da} set={v => majEx({ da: v })} max={2} pas={0.05} coul={M.produit(ex.a).couleur}/>
    {aq && <Section titre={`Épaississant 2 : ${ex.b === 'aucun' ? 'aucun' : `${M.produit(ex.b).court} ${fr(ex.db, 2)} %`} · pH ${fr(ex.pH, 1)}`} ouvert={!!ouv.b} onBascule={() => bascule('b')}>
      <label htmlFor="ce-xb" style={libelle}>Épaississant 2</label>
      <select id="ce-xb" value={ex.b} onChange={ev => majEx({ b: ev.target.value, db: ev.target.value === 'aucun' ? 0 : M.produit(ev.target.value).dref })} style={selectStyle}>
        <option value="aucun">aucun</option>{listeEx.map(p => <option key={p.id} value={p.id}>{p.court} : {p.famille}</option>)}</select>
      {ex.b !== 'aucun' && <CurseurDose id="ce-xdb" lab={`Dose ${/^[aeiouyéè]/i.test(M.produit(ex.b).court) ? 'd’' : 'de '}${M.produit(ex.b).court}`} val={ex.db} set={v => majEx({ db: v })} max={2} pas={0.05} coul={M.produit(ex.b).couleur}/>}
      <label htmlFor="ce-xph" style={{ ...libelle, marginTop: 6 }}>pH de la peinture : {fr(ex.pH, 1)}</label>
      <input id="ce-xph" type="range" min="5" max="10" step="0.5" value={ex.pH} onChange={ev => majEx({ pH: parseFloat(ev.target.value) })} aria-label="pH de la peinture" style={{ width: '100%', accentColor: '#7c3aed' }}/>
      <div style={{ fontSize: 13, color: KIT.txt2 }}>Seuls l’ASE et le HASE dépendent du pH.</div>
    </Section>}
    {!aq && <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 6 }}>En phase solvant, la simulation ne propose qu’un épaississant minéral : l’argile modifiée.</div>}
  </div>;
  const aEssayer = <ul style={liste}>
    <li>Pour chaque épaississant seul, comparez le rapport entre la lecture Brookfield et la lecture au cône-plan. Lequel est le plus « plat » ?</li>
    <li>Mettez de l’ASE ou du HASE et descendez le pH de 9 à 6 : que devient la viscosité au Brookfield ?</li>
    <li>En phase solvant, doublez la dose d’argile modifiée : quel viscosimètre réagit le plus ? Lequel ne bouge presque pas ?</li>
    <li>Combinez HEC et HEUR : peut-on dépasser 0,20 Pa·s au cône-plan sans dépasser 110 KU ?</li>
  </ul>;
  const retenirEx = <ARetenir><ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
    <li>Brookfield (repos), Stormer en KU (pot), cône-plan ICI (application) : trois gradients, trois usages</li>
    <li>Non associatifs : HEC (chaînes enchevêtrées), ASE (se déploie après neutralisation, dépend du pH) ; surtout à bas gradient</li>
    <li>Associatifs : bouts hydrophobes accrochés au latex et entre eux ; HEUR quasi newtonien, fort au cône-plan ; HASE dépendant du pH</li>
    <li>Minéral (argile modifiée, phase solvant) : plaquettes liées par liaisons hydrogène, seuil, rhéofluidifiant et thixotrope</li>
    <li>On combine souvent un épaississant de bas gradient et un de haut gradient</li>
  </ul></ARetenir>;

  const hypotheses = <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
    <li><strong>Modèle qualitatif</strong> : chaque épaississant ajoute à la peinture de base (quasi newtonienne : 40 mPa·s en phase aqueuse, 150 mPa·s pour la laque en phase solvant) une viscosité rhéofluidifiante (loi de Cross), un palier à haut gradient et, pour l’argile, l’ASE et le HASE, un seuil d’écoulement. Les paramètres reproduisent des ordres de grandeur de peintures ; ils ne décrivent aucun produit commercial. Les doses (en % de matière sèche dans la peinture) sont indicatives.</li>
    <li><strong>Milieux</strong> : comme dans le manuel de formulation d’Éduscol, l’épaississant minéral étudié est une argile modifiée (organophile) pour la phase solvant. Des argiles non modifiées (attapulgite, hectorite, bentonite) existent aussi pour les peintures en phase aqueuse, surtout contre la sédimentation : elles ne sont pas modélisées ici.</li>
    <li><strong>Viscosimètres</strong> : un gradient par appareil. Brookfield à 10 tr/min ≈ 2 s⁻¹ (cela dépend en réalité du mobile) ; Stormer : palette à 200 tr/min, gradient moyen mal défini, pris ici égal à 100 s⁻¹ ; cône-plan ICI : 10 000 s⁻¹. Les unités Krebs sont obtenues par interpolation entre des valeurs de référence publiées (40 KU ≈ 27 mPa·s, 62 KU ≈ 350 mPa·s, 84 KU ≈ 940 mPa·s, 141 KU ≈ 5 274 mPa·s) ; l’appareil mesure de 40 à 141 KU. 1 Pa·s = 10 poises.</li>
    <li><strong>Mélanges</strong> : les effets de deux épaississants s’ajoutent ; les synergies ou incompatibilités réelles (associatifs et tensioactifs, par exemple) ne sont pas modélisées.</li>
    <li><strong>ASE et HASE</strong> : la part des groupes carboxyle ionisés suit α = <Frac haut="1" bas={<>1 + 10<sup>pKa − pH</sup></>}/> avec un pKa apparent de 7 ; l’effet épaississant varie comme α².</li>
    <li><strong>Hors modèle</strong> : la thixotropie (temps de reprise après cisaillement : voir la simulation sur le test 3ITT et « Épaississants associatifs »), l’effet du liant sur les associatifs (taille et nature du latex), les autres épaississants (HMHEC, xanthane, silice pyrogénée), la température, les éclaboussures et l’élasticité. Les schémas des mécanismes sont symboliques.</li>
  </ul>;
  const panneauHypo = <div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={!!ouv.hypo} onBascule={() => bascule('hypo')}>{hypotheses}</Section></div>;

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .ce-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .ce-main { display: flex; flex-direction: column; gap: 12px; }
        .ce-ex { display: grid; gap: 12px; align-items: start; grid-template-columns: minmax(0, 1fr); margin-bottom: 12px; }
        @media (min-width: 901px) {
          .ce-l1 { grid-template-columns: minmax(0, 2fr) minmax(300px, 1fr); } .ce-l1 .ce-carte { order: 2; } .ce-l1 .ce-gauche { order: 1; }
          .ce-ex { grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr); } .ce-ex > * { grid-column: 1; } .ce-ex > .ce-reg { grid-column: 2; grid-row: 1 / span 3; }
        }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Choisir un épaississant</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Une peinture doit tenir dans le pot, se charger sur l’outil, puis s’appliquer et se tendre : chaque étape se joue à un <strong>gradient de vitesse</strong> différent. On compare aux trois viscosimètres des épaississants <strong>organiques non associatifs</strong> et <strong>associatifs</strong> (phase aqueuse) et un épaississant <strong>minéral</strong> (phase solvant) pour les choisir.</div>
      {enGuide && <div className="ce-l1">
        <div className="ce-carte"><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
        <div className="ce-gauche">{sceneGuide}</div>
      </div>}
      {enDefi && defi && <div style={{ ...styleBoite, marginBottom: 12 }}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${defi.kind}`} etat={defi.kind === 'identifier' ? suiviI : suiviC}/></div>}
      {enExplore && <>
        <div className="ce-ex">
          <div style={styleBoite}><SvgRheogramme courbes={courbesEx} titre="rhéogramme de la peinture épaissie"/></div>
          <div className="ce-reg">{reglagesEx}</div>
          <div style={styleBoite}>
            <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>Mesures</div>
            <LigneMesure nom="Brookfield (10 tr/min, repos)" valeur={txtBrook(Lex)} couleur="#b45309"/>
            <LigneMesure nom="Stormer (pot)" valeur={txtKU(Lex)} couleur="#15803d"/>
            <LigneMesure nom="Cône-plan ICI (application)" valeur={txtICI(Lex)} couleur="#1d4ed8"/>
          </div>
          <div style={styleBoite}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: KIT.txt }}>Loupe : {M.produit(ex.a).court}</span>
              <span style={{ display: 'flex', gap: 4 }}>{[[false, 'Au repos'], [true, 'Cisaillement']].map(([v, t]) => <button key={t} type="button" aria-pressed={ex.cis === v} onClick={() => majEx({ cis: v })} style={stylePetitBouton(ex.cis === v, '#0f766e')}>{t}</button>)}</span>
            </div>
            <SvgMecanisme id={ex.a} cisaille={ex.cis} pH={ex.pH}/>
          </div>
        </div>
        <Section titre="À essayer" ouvert={!!ouv.essayer} onBascule={() => bascule('essayer')}>{aEssayer}</Section>
        <Section titre="À retenir" ouvert={!!ouv.retenir} onBascule={() => bascule('retenir')}>{retenirEx}</Section>
      </>}
      {(enExplore || enDefi || (enGuide && sc === 'bilan')) && <div style={{ marginTop: 4 }}>{panneauHypo}</div>}
    </div>
  );
}
