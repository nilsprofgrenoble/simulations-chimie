import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./lentille1Modele";
import { Banc, EcranVu, Alg, CarteRayons, CarteSignes, CarteAutocol, CarteBessel, CarteLoupe, F_CONJ, F_GAMMA, F_BESSEL, F_TYPEA } from "./Lentille1Scene";

// ====================================================
// SIM 414 — « Lentille mince : images, focométrie et loupe » (première STL, SPCL, Image : images photographiques).
//  Parcours 1 « Former une image » : projection sur un écran, description de l'image, rayons particuliers, relation de conjugaison,
//  grandissement, taille de l'image, image agrandie (projecteur), condition de projection.
//  Parcours 2 « Mesurer une distance focale » : objet à l'infini, autocollimation (faisceau cylindrique), sources d'erreurs, méthode de Bessel,
//  séries de mesures (type A), comparaison des deux méthodes.
//  Parcours 3 « La loupe » : image non recueillie sur un écran, image virtuelle, conjugaison et grandissement, condition de l'effet loupe.
//  Capacités visées (jamais affichées) : propriétés d'une lentille mince convergente et tracé de rayons ; relation de conjugaison et grandissement ;
//  autocollimation ; méthode de Bessel ; évaluation de type A ; comparer deux méthodes ; image virtuelle d'une loupe ; condition de projection.
//  Notions reprises du Moodle SPCL « Image » 1re, séquence 5, sans ses situations ni ses valeurs (liste interdite : claude/plan_1STL_image.md).
// ====================================================
const BLEU = '#0369a1', NB = M.NB, nb = M.nbf;
const SIM_ID = 414, CLES = ['lent1-guide-p1', 'lent1-guide-p2', 'lent1-guide-p3'];
declarerDefis(SIM_ID, [['image', 'Calculer la position et le grandissement d’une image'], ['focale', 'Mesurer la distance focale d’une lentille inconnue']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const sel = { minHeight: 42, fontSize: 15, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt, maxWidth: '100%' };
const Choix = ({ nom, valeur, onChange, options }) => (
  <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>{nom}
    <select value={valeur} onChange={ev => onChange(ev.target.value)} style={{ ...sel, display: 'block', marginTop: 3 }}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
  </label>);
const Puce = ({ n, v, c = KIT.txt }) => <span style={{ display: 'inline-block', padding: '4px 10px', borderRadius: 999, background: '#f1f5f9', border: `1.5px solid ${KIT.bord}`, fontSize: 14, fontWeight: 700, color: c, margin: '0 6px 6px 0' }}>{indicesProfond(n)} = {v}</span>;
const borne = (x, a, b) => Math.max(a, Math.min(b, x));
// contraintes du banc : objet < lentille < écran
function deplacerPos(p, nom, v) {
  if (nom === 'o') return { ...p, xo: borne(v, (p.vue || [0])[0] + 2, p.xl - 1) };
  const max = p.max || M.BANC;
  if (nom === 'l') return { ...p, xl: borne(v, p.xo + 1, (p.mode === 'ecran' ? p.xs : max) - 1) };
  return { ...p, xs: borne(v, p.xl + 1, max) };
}
const etatEcran = p => { const OA = p.xo - p.xl, s = p.xs - p.xl; return { OA, s, d: M.flou(OA, p.f, s), OAp: M.conj(OA, p.f) }; };
const Tableau = ({ titre, t, dec }) => (
  <div style={{ overflowX: 'auto' }}>
    <div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, margin: '4px 0' }}>{titre}</div>
    <table style={{ borderCollapse: 'collapse', fontSize: 13.5, color: KIT.txt }}><tbody><tr>
      {t.map((x, i) => <td key={i} style={{ border: `1px solid ${KIT.bord}`, padding: '3px 5px', textAlign: 'center' }}>{nb(x, dec)}</td>)}
    </tr></tbody></table>
  </div>);

// ---------- exploration ----------
function Exploration() {
  const [p, setP] = useState({ xo: 5, xl: 35, xs: 60, f: 10, mode: 'ecran' });
  const [ray, setRay] = useState(true), [ouv, setOuv] = useState(true), [touche, setTouche] = useState(false);
  const { OA, s, d, OAp } = etatEcran(p), g = M.gamma(OA, OAp);
  const dep = (nom, v) => { setTouche(true); setP(o => deplacerPos(o, nom, v)); };
  const vu = p.mode === 'miroir' ? <EcranVu g={-1} diam={M.flouAutocol(-OA, p.f)} titre="dans le plan de l’objet" />
    : p.mode === 'oeil' ? <EcranVu g={OAp < 0 ? g : -1} diam={OAp < 0 ? 0 : 3} titre="ce que voit l’œil" vide={OAp >= 0} />
      : <EcranVu g={g} diam={d} titre="sur l’écran" />;
  return (
    <div style={{ display: 'grid', gap: 10, maxWidth: 980, margin: '0 auto' }}>
      <div style={{ fontSize: 14.5, color: KIT.txt }}>Faites glisser les <strong>poignées orange</strong> (objet, lentille, écran) le long du banc. L’écran vu de face montre ce qu’on observe.</div>
      <div className="l1-ex">
        <div><Banc {...p} rayons={ray} virtuel={p.mode === 'oeil'} deplacer={p.mode === 'ecran' ? ['o', 'l', 's'] : ['o', 'l']} onDeplacer={dep} pulse={touche ? null : 'l'} /></div>
        <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
          {vu}
          <div>{p.mode !== 'infini' && <Puce n="bar(OA)" v={`${nb(OA)}${NB}cm`} c="#ea580c" />}{p.mode === 'ecran' && <Puce n="distance lentille-écran" v={`${nb(s)}${NB}cm`} />}</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: p.mode === 'ecran' ? (d <= M.LAT ? '#15803d' : '#b45309') : KIT.txt2 }}>
            {p.mode === 'ecran' ? (OAp < 0 || OAp >= M.INF ? 'Aucune position de l’écran ne donne d’image nette.' : d <= M.LAT ? '✓ Image nette sur l’écran.' : 'Image floue : déplacez l’écran.')
              : p.mode === 'miroir' ? (M.netteAutocol(-OA, p.f) ? '✓ L’image revient nette dans le plan de l’objet.' : 'L’image qui revient est floue : déplacez la lentille.')
                : p.mode === 'oeil' ? (OAp < 0 ? 'L’œil voit une image droite et agrandie (image virtuelle).' : 'L’objet est au-delà de F : l’œil collé à la lentille ne voit pas d’image nette.') : ''}
          </div>
        </div>
      </div>
      <div style={styleBoite}><Section titre={`Réglages · f′ = ${nb(p.f)}${NB}cm · ${p.mode === 'ecran' ? 'écran' : p.mode === 'miroir' ? 'miroir (autocollimation)' : 'œil (loupe)'}`} ouvert={ouv} onBascule={() => setOuv(o => !o)}>
        <div className="l1-deux">
          <Choix nom="Distance focale f′ de la lentille" valeur={String(p.f)} onChange={x => setP(o => ({ ...o, f: Number(x) }))} options={[5, 8, 10, 12.5, 15, 20].map(f => [String(f), `${nb(f)} cm`])} />
          <Choix nom="Derrière la lentille" valeur={p.mode} onChange={x => setP(o => ({ ...o, mode: x, xs: Math.max(o.xs, o.xl + 1) }))} options={[['ecran', 'un écran'], ['miroir', 'un miroir plan (autocollimation)'], ['oeil', 'l’œil (loupe)']]} />
          <label style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, display: 'flex', alignItems: 'center', gap: 8, minHeight: 42 }}><input type="checkbox" checked={ray} onChange={ev => setRay(ev.target.checked)} style={{ width: 22, height: 22 }} />Tracer les rayons</label>
        </div>
      </Section></div>
    </div>);
}

export function SimulationLentille1() {
  const [mode, setMode] = useState(() => modeOuverture(CLES[0]));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [parc, setParc] = useEtatPersistant('lent1-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant(CLES[0], VIDE), [g2, setG2] = useEtatPersistant(CLES[1], VIDE), [g3, setG3] = useEtatPersistant(CLES[2], VIDE);
  const [pos, setPos] = useState({});
  const [notes, setNotes] = useState([]);
  const [defi, setDefi] = useState(null), [typeDefi, setTypeDefi] = useState('image');
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const guide = [g1, g2, g3][parc - 1], setGuide = [setG1, setG2, setG3][parc - 1];
  const sA = M.SERIE_AUTO, sB = M.SERIE_BESSEL, uB = M.incertA(sB), sbB = M.ecartType(sB), sbA = M.ecartType(sA);

  // positions initiales de chaque étape (objet, lentille, écran en cm sur le banc)
  const P1 = (xl, xs) => ({ xo: 5, xl, xs, f: 10, mode: 'ecran' });
  const P2e = (xl, xs, mode = 'ecran') => ({ xo: 5, xl, xs, f: M.F_P2, mode });
  const P2m = xl => ({ xo: 5, xl, xs: 60, f: M.F_P2, mode: 'miroir', vue: [0, 50], max: 50 });
  const P3 = (xl, mode) => ({ xo: 10, xl, xs: 35, f: 10, mode, vue: [0, 40], max: 40 });
  const INIT = {
    ecran: P1(35, 80), decrire: P1(35, 50), rayons: P1(35, 50), conj: P1(45, 95), gamma: P1(45, 95), taille: P1(45, 95),
    projecteur: P1(45, 65), condition: P1(30, 75), bilan1: P1(30, 46.5),
    infini: P2e(30, 70, 'infini'), infiniQ: P2e(30, 42.5, 'infini'), autocol: P2m(30), autocolQ: P2m(5 + M.F_P2), sources: P2m(5 + M.F_P2),
    bessel: P2e(35, 5 + M.D_P2), besselCalc: P2e(35, 65), serie: P2e(35, 65), incert: P2e(35, 65), comparer: P2e(35, 65), bilan2: P2e(35, 65),
    virtuelle: P3(16, 'ecran'), oeil: P3(16, 'oeil'), calcV: P3(15, 'oeil'), gammaV: P3(15, 'oeil'), loupe: P3(15, 'oeil'), bilan3: P3(15, 'oeil'),
  };
  const P = id => pos[id] || INIT[id];
  const majPos = (id, nom, v) => setPos(o => ({ ...o, [id]: deplacerPos(P(id), nom, v) }));
  const ecranNet = id => { const e = etatEcran(P(id)); return e.OAp > 0 && e.d <= M.LAT; };
  const okEcran = ecranNet('ecran');
  const pj = etatEcran(P('projecteur')), okProj = pj.OAp > 0 && pj.d <= M.LAT && Math.abs(M.gamma(pj.OA, pj.OAp)) > 1;
  const pi = P('infini'), okInf = Math.abs(pi.xs - pi.xl - pi.f) * M.DIAM / pi.f <= M.LAT;
  const pa = P('autocol'), okAuto = M.netteAutocol(pa.xl - pa.xo, pa.f);
  const okBessel = notes.length >= 2 && Math.abs(notes[0] - notes[1]) > 5;
  const pb = P('bessel'), netB = ecranNet('bessel');
  const noter = () => setNotes(n => (n.some(x => Math.abs(x - pb.xl) < 3) ? n : [...n, pb.xl].slice(-2)));

  const ETAPES1 = [
    { id: 'ecran', titre: 'Projeter une image sur un écran',
      texte: <>Une lanterne éclaire un objet, la flèche AB, à gauche du banc. Une lentille convergente de distance focale <strong>f′ = 10{NB}cm</strong> est placée à 30{NB}cm de l’objet. Faites glisser l’<strong>écran</strong> (poignée orange) jusqu’à obtenir une image <strong>nette</strong>.</>,
      tache: { type: 'action', ok: okEcran, consigne: okEcran ? `✓ Image nette : l’écran est à ${nb(etatEcran(P('ecran')).s)}${NB}cm de la lentille.` : 'Déplacez l’écran.', attente: okEcran ? null : 'L’écran vu de face montre une tache floue : cherchez la position où l’image est la plus fine.' } },
    { id: 'decrire', titre: 'Décrire l’image',
      texte: <>Comparez l’image nette sur l’écran (vue de face) à l’objet : orientation de la flèche et du fanion, taille.</>,
      tache: { type: 'qcm', q: 'Comment est l’image obtenue ?', ordreFixe: true, bonne: 2,
        options: ['Droite et agrandie', 'Renversée et agrandie', 'Renversée et rétrécie', 'Droite et rétrécie'],
        expl: 'La flèche pointe vers le bas et le fanion est passé à gauche : l’image est renversée. Elle est plus petite que l’objet : rétrécie.',
        indice: 'Regardez dans quel sens pointe la flèche sur l’écran, et comparez sa taille à celle de l’objet.' } },
    { id: 'rayons', titre: 'Trois rayons particuliers',
      texte: <>Pour prévoir l’image sans manipuler, on trace des rayons issus du sommet B de l’objet. Trois rayons sont faciles à tracer : celui qui passe par le centre optique <strong>O</strong>, celui qui arrive <strong>parallèle à l’axe optique</strong>, et celui qui passe par le foyer objet <strong>F</strong>. Ils se croisent en B′.</>,
      tache: { type: 'qcm', q: 'Le rayon issu de B qui arrive parallèle à l’axe optique ressort de la lentille…', ordreFixe: true, bonne: 0,
        options: ['en passant par le foyer image F′', 'sans être dévié, en ligne droite', 'parallèle à l’axe optique, sans dévier', 'en passant par le foyer objet F'],
        expl: 'Un rayon parallèle à l’axe ressort en passant par le foyer image F′ (en bleu). Le rayon par O n’est pas dévié ; le rayon par F ressort parallèle à l’axe.',
        indice: 'Suivez le rayon bleu : il arrive horizontal sur la lentille. Par quel point repasse-t-il sur l’axe ?' } },
    { id: 'conj', titre: 'Calculer la position de l’image',
      retenirTitre: 'Construire une image : trois rayons', retenir: <><CarteRayons /><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Parallèle à l’axe → ressort par F′ ; par O → non dévié ; par F → ressort parallèle.</li><li>Deux rayons suffisent pour trouver B′.</li></ul></>,
      texte: <>La position de l’image se calcule avec la <strong>relation de conjugaison</strong>. Les distances sont <strong>algébriques</strong> : l’axe est orienté dans le sens de la lumière, à partir de O. L’objet est avant la lentille, donc <Alg>OA</Alg> est négatif.
        <div style={{ margin: '8px 0' }}>{F_CONJ}</div>On a éloigné la lentille : <strong><Alg>OA</Alg> = −40{NB}cm</strong>, f′ = 10{NB}cm. L’écran est caché.</>,
      tache: { type: 'num', q: 'Calculez la position de l’image bar(OA′) (en cm, avec son signe).', unite: 'cm', vrai: 40 / 3, tol: 0.03, affiche: v => nb(v, 1), cs: 3, carnet: 'bar(OA′) (objet à 40 cm)',
        calcul: () => ['frac(1|bar(OA′)) = frac(1|f′) + frac(1|bar(OA)) = frac(1|10) + frac(1|−40) = 0,075 cm⁻¹', 'bar(OA′) = frac(1|0,075) = 13,3 cm (positif : l’image est après la lentille, réelle).'],
        pieges: [[8, 'Vous avez ajouté 1/bar(OA) au lieu de le retrancher : la relation est frac(1|bar(OA′)) − frac(1|bar(OA)) = frac(1|f′), avec bar(OA) = −40 cm.', 0.03], [-40 / 3, 'Le signe est faux : une image réelle se forme après la lentille, bar(OA′) > 0.', 0.03], [0.075, 'C’est frac(1|bar(OA′)) : prenez l’inverse pour obtenir bar(OA′).', 0.03]],
        expl: 'bar(OA′) = 13,3 cm : l’image réelle se forme à 13,3 cm après la lentille.', indice: 'Isolez frac(1|bar(OA′)) = frac(1|f′) + frac(1|bar(OA)), remplacez avec bar(OA) = −40 cm, puis prenez l’inverse.' } },
    { id: 'gamma', titre: 'Le grandissement',
      texte: <>Le <strong>grandissement</strong> γ compare l’image à l’objet (sans unité) :
        <div style={{ margin: '8px 0' }}>{F_GAMMA}</div>On vient de trouver <strong><Alg>OA′</Alg> = 13,3{NB}cm</strong> pour <strong><Alg>OA</Alg> = −40{NB}cm</strong>.</>,
      tache: { type: 'num', q: 'Calculez le grandissement γ (sans unité, avec son signe).', unite: '', vrai: -1 / 3, tol: 0.03, affiche: v => nb(v, 2), cs: 2, carnet: 'γ (objet à 40 cm)',
        calcul: () => ['γ = frac(bar(OA′)|bar(OA)) = frac(13,3|−40) = −0,33'],
        pieges: [[1 / 3, 'Le signe compte : bar(OA) est négatif, γ est négatif (image renversée).', 0.03], [-3, 'Rapport inversé : γ = bar(OA′) divisé par bar(OA).', 0.03]],
        expl: 'γ = −0,33 : |γ| < 1, image rétrécie ; γ < 0, image renversée.', indice: 'Divisez bar(OA′) par bar(OA), en gardant les signes.' } },
    { id: 'taille', titre: 'La taille de l’image',
      texte: <>L’objet mesure <strong><Alg>AB</Alg> = 2,0{NB}cm</strong> (vers le haut). Le grandissement vaut <strong>γ = −0,33</strong>.</>,
      tache: { type: 'num', q: 'Calculez bar(A′B′) (en cm, avec son signe).', unite: 'cm', vrai: -2 / 3, tol: 0.04, affiche: v => nb(v, 2), cs: 2, carnet: 'bar(A′B′) (objet à 40 cm)',
        calcul: () => ['bar(A′B′) = γ × bar(AB) = −0,33 × 2,0 = −0,67 cm', 'Le signe moins indique une image renversée.'],
        pieges: [[2 / 3, 'Le signe indique le sens de l’image : ici elle est renversée, bar(A′B′) < 0.', 0.04], [-6, 'Il faut multiplier bar(AB) par γ, pas diviser.', 0.04]],
        expl: 'bar(A′B′) = −0,67 cm : image renversée, trois fois plus petite que l’objet.', indice: 'bar(A′B′) = γ × bar(AB).' } },
    { id: 'projecteur', titre: 'Une image agrandie : le projecteur',
      retenirTitre: 'Conjugaison et grandissement', retenir: <><CarteSignes />{F_CONJ}{F_GAMMA}<ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Distances algébriques, comptées depuis O dans le sens de la lumière.</li><li>|γ| &gt; 1 : agrandie ; γ &lt; 0 : renversée.</li></ul></>,
      texte: <>Un projecteur donne une image <strong>agrandie</strong> sur un écran. Déplacez la <strong>lentille</strong> et l’<strong>écran</strong> pour obtenir une image nette <strong>plus grande que l’objet</strong>.</>,
      tache: { type: 'action', ok: okProj, consigne: okProj ? '✓ Image nette et agrandie : l’objet est proche du foyer F, mais au-delà.' : 'Déplacez la lentille, puis l’écran.', attente: okProj ? null : pj.OAp > 0 && pj.d <= M.LAT ? 'Image nette, mais pas agrandie : rapprochez la lentille de l’objet, puis refaites la mise au point.' : pj.OAp < 0 ? 'L’objet est entre F et la lentille : aucune image sur l’écran. Éloignez un peu la lentille.' : 'Image floue : déplacez l’écran.' } },
    { id: 'condition', titre: 'La condition pour projeter',
      texte: <>Essayez plusieurs positions de la lentille. Les foyers F et F′ sont marqués sur l’axe.</>,
      tache: { type: 'qcm', q: 'Où doit être l’objet pour qu’on obtienne une image sur un écran ?', ordreFixe: true, bonne: 3,
        options: ['Entre le foyer objet F et la lentille', 'N’importe où devant la lentille', 'Exactement au foyer objet F', 'Avant le foyer objet F (|bar(OA)| > f′)'],
        expl: 'L’objet doit être plus loin de la lentille que le foyer F. Au foyer, les rayons ressortent parallèles (image à l’infini) ; entre F et la lentille, ils divergent : pas d’image sur un écran.',
        indice: 'Placez la lentille à moins de 10 cm de l’objet : trouvez-vous encore une image nette ?' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1',
      texte: <>Vous savez tracer les rayons particuliers, calculer la position (<Alg>OA′</Alg>) et la taille (<Alg>A′B′</Alg>) d’une image avec la relation de conjugaison et le grandissement, et dire quand on peut projeter une image. Parcours suivant : mesurer une distance focale.</> },
  ];

  const ETAPES2 = [
    { id: 'infini', titre: 'Un objet très éloigné',
      texte: <>On observe un objet <strong>très éloigné</strong> (un immeuble au loin) : ses rayons arrivent pratiquement <strong>parallèles</strong>. La lentille est inconnue. Déplacez l’<strong>écran</strong> jusqu’à une image nette.</>,
      tache: { type: 'action', ok: okInf, consigne: okInf ? `✓ Image nette : l’écran est à ${nb(pi.xs - pi.xl)}${NB}cm de la lentille.` : 'Déplacez l’écran.', attente: okInf ? null : 'Cherchez la position où le faisceau se resserre en un point.' } },
    { id: 'infiniQ', titre: 'Ce que mesure cette distance',
      texte: <>L’image nette est à <strong>12,5{NB}cm</strong> de la lentille.</>,
      tache: { type: 'qcm', q: 'Que représente la distance lentille-écran quand l’objet est très éloigné ?', ordreFixe: true, bonne: 1,
        options: ['Le double de la distance focale', 'La distance focale f′ de la lentille', 'La distance entre les deux foyers F et F′', 'La taille de l’image de l’objet'],
        expl: 'Des rayons parallèles à l’axe convergent au foyer image F′ : l’image d’un objet à l’infini est dans le plan focal, à f′ de la lentille. Ici f′ ≈ 12,5 cm.',
        indice: 'Où se croisent des rayons qui arrivent parallèles à l’axe ?' } },
    { id: 'autocol', titre: 'La méthode d’autocollimation',
      texte: <>Au laboratoire, on n’a pas d’objet à l’infini : on en fabrique l’équivalent. On colle un <strong>miroir plan</strong> derrière la lentille ; la lumière fait un aller-retour. Déplacez la <strong>lentille</strong> jusqu’à ce que l’image revienne <strong>nette dans le plan de l’objet</strong>.</>,
      tache: { type: 'action', ok: okAuto, consigne: okAuto ? `✓ Image nette dans le plan de l’objet : la lentille est à ${nb(pa.xl - pa.xo)}${NB}cm de l’objet.` : 'Déplacez la lentille.', attente: okAuto ? null : 'L’image qui revient est floue : cherchez la position où elle devient fine.' } },
    { id: 'autocolQ', titre: 'Pourquoi ça marche',
      texte: <>Regardez les rayons quand l’image revient nette : entre la lentille et le miroir, ils forment un faisceau <strong>cylindrique</strong> (parallèle à l’axe).</>,
      tache: { type: 'qcm', q: 'Pourquoi la distance objet-lentille est-elle alors égale à f′ ?', ordreFixe: true, bonne: 2,
        options: ['Le miroir double la distance focale de la lentille', 'L’image revient toujours dans le plan de l’objet', 'L’objet est en F : les rayons sortent parallèles', 'La lumière parcourt deux fois la même distance'],
        expl: 'Objet au foyer F : les rayons sortent parallèles, le miroir plan les renvoie parallèles, et la lentille les fait reconverger en F, dans le plan de l’objet. On mesure donc f′ = distance objet-lentille.',
        indice: 'Que fait une lentille des rayons issus de son foyer F ?' } },
    { id: 'sources', titre: 'Les sources d’erreurs',
      retenirTitre: 'L’autocollimation', retenir: <><CarteAutocol /><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Miroir plan derrière la lentille ; image nette dans le plan de l’objet.</li><li>Alors l’objet est en F : f′ = distance objet-lentille.</li></ul></>,
      texte: <>On refait l’autocollimation 10 fois, en démontant le support entre deux mesures. Les valeurs ne sont pas toutes égales.</>,
      tache: { type: 'qcm', q: 'Laquelle de ces causes rend la mesure incertaine ?', ordreFixe: true, bonne: 0,
        options: ['La latitude de mise au point', 'La lumière qui va trop vite pour l’œil', 'Le miroir qui inverse les couleurs', 'La lentille qui change de focale'],
        expl: 'L’image paraît nette sur un petit intervalle de positions (latitude de mise au point). S’y ajoute la position du centre optique O dans le support, mal connue : l’index du support n’est pas exactement au centre de la lentille.',
        indice: 'Déplacez un peu la lentille autour de la bonne position : l’image change-t-elle beaucoup ?' } },
    { id: 'bessel', titre: 'La méthode de Bessel',
      texte: <>Objet et écran sont fixes, séparés de <strong>D = 60{NB}cm</strong> (plus de quatre fois f′). Il existe <strong>deux positions</strong> de la lentille qui donnent une image nette. Trouvez-les et notez chacune avec le bouton (vous avez noté : {notes.length ? notes.map(x => `${nb(x)} cm`).join(' et ') : 'rien'}).
        <div style={{ marginTop: 8 }}><button onClick={noter} disabled={!netB} style={styleBouton(netB, '#15803d')}>Noter cette position de la lentille</button></div></>,
      tache: { type: 'action', ok: okBessel, consigne: okBessel ? `✓ Deux positions : la lentille s’est déplacée de d = ${nb(Math.abs(notes[0] - notes[1]))}${NB}cm.` : 'Déplacez la lentille ; notez chaque position nette.', attente: okBessel ? null : notes.length ? 'Cherchez l’autre position nette, plus loin de l’objet.' : 'Partez près de l’objet et éloignez la lentille.' } },
    { id: 'besselCalc', titre: 'Calculer f′ par la méthode de Bessel',
      texte: <>Avec <strong>D = 60{NB}cm</strong> et un déplacement mesuré <strong>d = 24,5{NB}cm</strong> entre les deux positions nettes, la distance focale se calcule par :
        <div style={{ margin: '8px 0' }}>{F_BESSEL}</div></>,
      tache: { type: 'num', q: 'Calculez la distance focale f′ (en cm).', unite: 'cm', vrai: (3600 - 24.5 ** 2) / 240, tol: 0.02, affiche: v => nb(v, 1), cs: 3, carnet: 'f′ par Bessel',
        calcul: () => ['f′ = frac(D² − d²|4 D) = frac(60² − 24,5²|4 × 60)', '= frac(3 600 − 600,25|240) = 12,5 cm'],
        pieges: [[(60 - 24.5) ** 2 / 240, 'Calculez D² puis d² séparément : (D − d)² n’est pas D² − d².', 0.02], [(3600 - 24.5 ** 2) / 60, 'Le dénominateur est 4 × D = 240 cm.', 0.02]],
        expl: 'f′ = 12,5 cm, en accord avec l’autocollimation.', indice: 'Calculez D², puis d², faites la différence et divisez par 4 × D.' } },
    { id: 'serie', titre: 'Deux séries de 10 mesures',
      texte: <>On a mesuré 10 fois f′ par chaque méthode (en cm) :
        <Tableau titre="Autocollimation" t={sA} dec={1} /><Tableau titre="Bessel" t={sB} dec={2} />
        <div style={{ marginTop: 6 }}>Écart-type expérimental : <strong>s = {nb(sbA, 2)}{NB}cm</strong> (autocollimation) ; <strong>s = {nb(sbB, 3)}{NB}cm</strong> (Bessel).</div></>,
      tache: { type: 'qcm', q: 'Que montrent ces deux séries ?', ordreFixe: true, bonne: 3,
        options: ['L’autocollimation est la méthode la plus fidèle', 'Les deux méthodes sont aussi dispersées', 'On ne peut rien dire avec 10 mesures', 'Les mesures par Bessel sont moins dispersées'],
        expl: 'L’écart-type des mesures de Bessel est environ quatre fois plus petit : la méthode est plus fidèle (moins de dispersion).',
        indice: 'Comparez les deux écarts-types s : plus s est petit, moins les valeurs sont dispersées.' } },
    { id: 'incert', titre: 'L’incertitude-type (type A)',
      texte: <>Pour une série de N mesures indépendantes, l’incertitude-type sur la moyenne est :
        <div style={{ margin: '8px 0' }}>{F_TYPEA}</div>Méthode de Bessel : <strong>s<sub>exp</sub> = {nb(sbB, 3)}{NB}cm</strong>, <strong>N = 10</strong>.</>,
      tache: { type: 'num', q: 'Calculez u(f′) pour la méthode de Bessel (en cm, avec deux chiffres significatifs).', unite: 'cm', vrai: Number(nb(sbB, 3).replace(',', '.')) / Math.sqrt(10), tol: 0.04, affiche: v => nb(v, 3), cs: 2, carnet: 'u(f′) Bessel',
        calcul: () => [`u(f′) = frac(s|√N) = frac(${nb(sbB, 3)}|√10) = ${nb(Number(nb(sbB, 3).replace(',', '.')) / Math.sqrt(10), 3)} cm`],
        pieges: [[Number(nb(sbB, 3).replace(',', '.')) / 10, 'Divisez par √10 ≈ 3,16, pas par 10.', 0.04], [Number(nb(sbB, 3).replace(',', '.')), 'C’est l’écart-type d’une mesure : l’incertitude sur la moyenne de 10 mesures est plus petite (÷ √N).', 0.04], [0.03, 'Juste, mais gardez ici deux chiffres significatifs : on n’arrondit u (par excès, à un chiffre) qu’à l’écriture du résultat.', 0.05], [0.02, 'Gardez ici deux chiffres significatifs : on n’arrondit u (par excès, à un chiffre) qu’à l’écriture du résultat.', 0.05]],
        expl: `u(f′) ≈ ${nb(uB, 2)} cm. Résultat : f′ = ${nb(M.moyenne(sB), 2)} cm avec u(f′) = ${nb(Math.ceil(uB * 100 - 1e-9) / 100, 2)} cm (incertitude-type arrondie par excès à un chiffre significatif).`, indice: 'Divisez l’écart-type par la racine carrée de 10.' } },
    { id: 'comparer', titre: 'Pourquoi Bessel est plus fidèle',
      retenirTitre: 'Bessel et incertitude de type A', retenir: <><CarteBessel />{F_BESSEL}{F_TYPEA}<ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Il faut D &gt; 4 f′.</li><li>Type A : écart-type de la série divisé par √N.</li></ul></>,
      texte: <>En autocollimation, on mesure une distance objet-lentille, lue à l’index du support. Avec Bessel, on mesure le <strong>déplacement d</strong> du même support entre deux positions.</>,
      tache: { type: 'qcm', q: 'Quelle erreur la méthode de Bessel élimine-t-elle ?', ordreFixe: true, bonne: 1,
        options: ['Le flou dû à la latitude de mise au point de l’image', 'Le décalage entre l’index du support et O', 'L’erreur de lecture de la distance D', 'La dispersion de la lumière blanche'],
        expl: 'Le décalage entre l’index du support et le centre optique s’ajoute aux deux positions : il disparaît dans la différence d. La latitude de mise au point demeure, mais pèse peu dans la formule. S’il change à chaque remontage, ce décalage disperse les mesures d’autocollimation ; s’il est fixe, il les décale toutes : dans les deux cas, Bessel l’élimine.',
        indice: 'Si l’index est décalé de 3 mm par rapport à O, que devient ce décalage quand on fait la différence de deux positions ?' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2',
      texte: <>Vous savez mesurer une distance focale avec un objet éloigné, par autocollimation et par la méthode de Bessel, évaluer une incertitude-type de type A et comparer deux méthodes par la dispersion de leurs mesures. Parcours suivant : la loupe.</> },
  ];

  const pv = etatEcran(P('virtuelle'));
  const ETAPES3 = [
    { id: 'virtuelle', titre: 'Un objet très proche de la lentille',
      texte: <>La lentille (f′ = 10{NB}cm) est maintenant à <strong>6{NB}cm</strong> de l’objet. Essayez de recueillir l’image en déplaçant l’<strong>écran</strong>.</>,
      tache: { type: 'qcm', q: 'Peut-on recueillir l’image sur l’écran ?', ordreFixe: true, bonne: 3,
        options: ['Oui, mais très loin de la lentille, au bout du banc', 'Oui, juste derrière la lentille', 'Oui, mais elle est très floue', 'Non : la lumière qui sort diverge'],
        expl: 'L’objet est entre F et la lentille : les rayons ressortent divergents, ils ne se croisent nulle part après la lentille. Aucune image ne se forme sur un écran.',
        indice: `Déplacez l’écran sur tout le banc : la tache devient-elle plus petite quelque part ? (diamètre actuel : ${nb(pv.d)} cm)` } },
    { id: 'oeil', titre: 'Regarder à travers la lentille',
      texte: <>On remplace l’écran par l’<strong>œil</strong>. Les rayons qui sortent divergent ; prolongés vers l’arrière (en pointillés), ils semblent venir d’un point B′.</>,
      tache: { type: 'qcm', q: 'Comment l’œil voit-il l’objet ?', ordreFixe: true, bonne: 0,
        options: ['Droit, agrandi, du côté de l’objet', 'Renversé, agrandi, derrière la lentille', 'Droit, rétréci, derrière la lentille', 'Renversé, rétréci, du côté de l’objet'],
        expl: 'Les prolongements se croisent du même côté que l’objet : l’image est droite et agrandie. Elle n’existe pas « réellement » (on ne peut pas la projeter) : c’est une image virtuelle.',
        indice: 'Regardez où se croisent les pointillés, et dans quel sens pointe la flèche B′.' } },
    { id: 'calcV', titre: 'La relation de conjugaison marche encore',
      texte: <>La lentille est à <strong>5{NB}cm</strong> de l’objet : <strong><Alg>OA</Alg> = −5{NB}cm</strong>, f′ = 10{NB}cm.<div style={{ margin: '8px 0' }}>{F_CONJ}</div></>,
      tache: { type: 'num', q: 'Calculez bar(OA′) (en cm, avec son signe).', unite: 'cm', vrai: -10, tol: 0.03, affiche: v => nb(v, 1), cs: 2, carnet: 'bar(OA′) (loupe)',
        calcul: () => ['frac(1|bar(OA′)) = frac(1|f′) + frac(1|bar(OA)) = frac(1|10) + frac(1|−5) = −0,10 cm⁻¹', 'bar(OA′) = −10 cm : négatif, l’image est avant la lentille (virtuelle).'],
        pieges: [[10, 'Le signe compte : bar(OA′) négatif signifie que l’image est du côté de l’objet (virtuelle).', 0.03], [10 / 3, 'Vous avez ajouté 1/bar(OA) au lieu de le retrancher.', 0.03]],
        expl: 'bar(OA′) = −10 cm : l’image virtuelle est à 10 cm avant la lentille.', indice: 'Même calcul qu’au parcours 1 : frac(1|bar(OA′)) = frac(1|f′) + frac(1|bar(OA)).' } },
    { id: 'gammaV', titre: 'Le grandissement de la loupe',
      texte: <>On a trouvé <strong><Alg>OA′</Alg> = −10{NB}cm</strong> pour <strong><Alg>OA</Alg> = −5{NB}cm</strong>.</>,
      tache: { type: 'num', q: 'Calculez le grandissement γ.', unite: '', vrai: 2, tol: 0.03, affiche: v => nb(v, 1), cs: 2, carnet: 'γ (loupe)',
        calcul: () => ['γ = frac(bar(OA′)|bar(OA)) = frac(−10|−5) = 2'],
        pieges: [[-2, 'Deux nombres négatifs : leur quotient est positif (image droite).', 0.03], [0.5, 'Rapport inversé : γ = bar(OA′) divisé par bar(OA).', 0.03]],
        expl: 'γ = 2 : image droite (γ > 0), deux fois plus grande (|γ| > 1).', indice: 'γ = bar(OA′) divisé par bar(OA), avec les signes.' } },
    { id: 'loupe', titre: 'L’effet loupe',
      texte: <>Déplacez l’objet et la lentille, en regardant ce que voit l’œil.</>,
      tache: { type: 'qcm', q: 'Où doit être l’objet pour que la lentille serve de loupe ?', ordreFixe: true, bonne: 2,
        options: ['Avant le foyer objet F, loin de la lentille', 'Exactement au foyer objet F de la lentille', 'Entre le foyer objet F et la lentille', 'Après la lentille'],
        expl: 'Entre F et la lentille, l’image est virtuelle, droite et agrandie : c’est l’effet loupe. Au-delà de F, on obtient une image réelle, renversée.',
        indice: 'Comparez la distance objet-lentille à f′ = 10 cm quand l’œil voit une image droite.' } },
    { id: 'bilan3', titre: 'Le bilan du parcours 3',
      retenirTitre: 'Image virtuelle : la loupe', retenir: <><CarteLoupe /><ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 }}><li>Objet entre F et la lentille : image virtuelle, droite, agrandie (bar(OA′) &lt; 0).</li><li>Elle se voit à l’œil mais ne se projette pas sur un écran.</li></ul></>,
      texte: <>Vous savez expliquer pourquoi l’image donnée par une loupe n’est pas réelle, la calculer avec la relation de conjugaison, et dire où placer l’objet pour un effet loupe. En exploration, essayez l’écran, le miroir et l’œil avec différentes lentilles ; en défi, calculez une image et mesurez une focale inconnue.</> },
  ];
  const ETAPES = [ETAPES1, ETAPES2, ETAPES3][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const resolu = !!((guide.reussies && guide.reussies[idx]) || (guide.reps && guide.reps[`vu${idx}`]));

  const nouveauDefi = t => setDefi(t === 'image' ? { ...M.tirageDefiImage(), genre: 'image', verifie: false, corr: false } : { ...M.tirageDefiFocale(), genre: 'focale', verifie: false, corr: false });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const fin = parc < 3
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search" />Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target" />Défis</button></span>;

  // ---------- scènes du parcours ----------
  const box = ch => <div style={{ ...styleBoite, padding: 6, display: 'grid', gap: 8 }}>{ch}</div>;
  function sceneGuide() {
    const p = P(idE), { OA, s, d, OAp } = etatEcran(p), g = M.gamma(OA, OAp);
    const dep = (nom, v) => majPos(idE, nom, v);
    const banc = (o = {}) => <Banc {...p} onDeplacer={dep} {...o} />;
    const cote = ch => <div className="l1-pile">{ch}</div>;
    if (idE === 'ecran') return box(cote(<>{banc({ deplacer: ['s'], rayons: false, image: false, pulse: okEcran ? null : 's' })}<EcranVu g={g} diam={d} /></>));
    if (idE === 'decrire') return box(cote(<>{banc({ rayons: false, image: false })}<div className="l1-deux" style={{ maxWidth: 420, margin: '0 auto' }}><EcranVu g={1} diam={0} titre="l’objet (vu de face)" /><EcranVu g={g} diam={d} /></div></>));
    if (idE === 'rayons') return box(banc({ image: true, ecran: false }));
    if (idE === 'conj') return box(banc({ rayons: false, image: resolu, ecran: false, cotes: true }));
    if (idE === 'gamma' || idE === 'taille') return box(banc({ rayons: resolu, image: resolu, ecran: false, cotes: true }));
    if (idE === 'projecteur') return box(cote(<>{banc({ deplacer: ['l', 's'], rayons: false, image: false, pulse: okProj ? null : 'l' })}<EcranVu g={g} diam={d} /></>));
    if (idE === 'condition' || idE === 'bilan1') return box(cote(<>{banc({ deplacer: ['l', 's'], rayons: resolu, image: false })}<EcranVu g={g} diam={d} vide={OAp < 0 || OAp >= M.INF} /></>));
    if (idE === 'infini' || idE === 'infiniQ') return box(cote(<>{banc({ deplacer: ['s'], rayons: true, image: false, montrerF: idE === 'infiniQ' && resolu })}<EcranVu g={-0.6} diam={Math.abs(s - p.f) * M.DIAM / p.f} titre="sur l’écran" /></>));
    if (idE === 'autocol' || idE === 'autocolQ' || idE === 'sources') return box(cote(<>{banc({ deplacer: idE === 'autocol' || idE === 'sources' ? ['l'] : [], rayons: true, image: false, montrerF: idE !== 'autocol' || okAuto, pulse: idE === 'autocol' && !okAuto ? 'l' : null })}<EcranVu g={-1} diam={M.flouAutocol(-OA, p.f)} titre="dans le plan de l’objet" /></>));
    if (idE === 'bessel') return box(cote(<>{banc({ deplacer: ['l'], rayons: false, image: false, montrerF: false, pulse: notes.length ? null : 'l' })}<EcranVu g={g} diam={d} /></>));
    if (parc === 2) return box(<><CarteBessel /><div style={{ fontSize: 13.5, color: KIT.txt2, textAlign: 'center' }}>objet et écran fixes (D = 60 cm) ; deux positions nettes de la lentille, séparées de d</div></>);
    if (idE === 'virtuelle') return box(cote(<>{banc({ deplacer: ['s'], rayons: false, image: false })}<EcranVu g={g} diam={d} vide /></>));
    if (idE === 'oeil') return box(cote(<>{banc({ rayons: true, virtuel: true, image: true })}<EcranVu g={g} diam={0} titre="ce que voit l’œil" /></>));
    if (idE === 'calcV' || idE === 'gammaV') return box(banc({ rayons: resolu, virtuel: resolu, image: resolu, cotes: true }));
    return box(cote(<>{banc({ deplacer: ['o', 'l'], rayons: true, virtuel: true, image: true })}<EcranVu g={OAp < 0 ? g : -1} diam={OAp < 0 ? 0 : 3} vide={OAp >= 0} titre="ce que voit l’œil" /></>));
  }

  // ---------- défis ----------
  const verifier = () => {
    if (defi.genre === 'image') { const dq = M.diagDefiImage(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterA(dq.ok); }
    else { const dq = M.diagDefiFocale(defi); setDefi(d => ({ ...d, verifie: true, ok: dq.ok, dq })); noterB(dq.ok); }
  };
  const maj = o => setDefi(d => ({ ...d, ...o, verifie: false, corr: false }));
  const champ = (v, set, lab, u) => <label style={{ display: 'block', fontSize: 14.5, fontWeight: 700, color: KIT.txt, marginTop: 6 }}>{lab}
    <span style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}><input value={v} onChange={ev => set(ev.target.value)} inputMode="decimal" style={{ ...sel, width: 130 }} />{u}</span></label>;
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['image', 'Calculer une image'], ['focale', 'Mesurer une focale']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'image' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : où est l’image, et comment est-elle ?</div>
      <div style={lbl}>Une lentille convergente de distance focale <strong>f′ = {nb(defi.f)}{NB}cm</strong> donne l’image d’un objet placé à <strong>{nb(-defi.OA)}{NB}cm</strong> devant elle. Calculez <Alg>OA′</Alg> (en cm) et le grandissement γ, avec leurs signes, à 3{NB}% près.</div>
      {champ(defi.rOAp, x => maj({ rOAp: x }), <>Position de l’image <Alg>OA′</Alg></>, 'cm')}
      {champ(defi.rG, x => maj({ rG: x }), 'Grandissement γ', '')}
      <IndiceDefi>Écrivez d’abord <Alg>OA</Alg> avec son signe (négatif). Puis frac(1|bar(OA′)) = frac(1|f′) + frac(1|bar(OA)), et γ = frac(bar(OA′)|bar(OA)).</IndiceDefi>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target" />Défi : mesurer la distance focale d’une lentille inconnue</div>
      <div style={lbl}>Déplacez la lentille et l’écran sur le banc pour obtenir une image nette, lisez les positions, puis calculez f′ (à 8{NB}% près). Positions : objet {nb(5)}{NB}cm, lentille <strong>{nb(defi.xl)}{NB}cm</strong>, écran <strong>{nb(defi.xs)}{NB}cm</strong>.</div>
      {champ(defi.rep, x => maj({ rep: x }), 'Distance focale f′', 'cm')}
      <IndiceDefi>Avec une image nette : <Alg>OA</Alg> = position de l’objet − position de la lentille, <Alg>OA′</Alg> = position de l’écran − position de la lentille. Puis f′ = bar(OA) × bar(OA′) divisé par (bar(OA) − bar(OA′)), tiré de la relation de conjugaison.</IndiceDefi>
    </>}
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={() => nouveauDefi(defi.genre)} style={styleBouton(false)}><Pic n="refresh" />Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.dq.msg : `✗ ${defi.dq.msg}`)}</div>}
    {defi.verifie && !defi.ok && defi.corr && <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#fffbeb', border: '1.5px solid #f59e0b', fontSize: 14, lineHeight: 1.6, color: KIT.txt }}>
      {defi.genre === 'image' ? indicesProfond(<>bar(OA) = {nb(defi.OA)} cm ; {`frac(1|bar(OA′)) = frac(1|${nb(defi.f)}) + frac(1|${nb(defi.OA)})`} ; <strong>bar(OA′) = {nb(defi.OAp)}{NB}cm</strong> ; <strong>γ = {nb(defi.g, 2)}</strong>.</>)
        : <>La lentille cachée a une focale de <strong>{nb(defi.f)}{NB}cm</strong>. Avec la lentille à {nb(defi.xl)} cm, l’image nette serait à {nb(defi.xl + M.conj(5 - defi.xl, defi.f))} cm sur le banc.</>}
    </div>}
  </div>);
  const sceneDefi = defi && (defi.genre === 'image'
    ? <Banc xo={5} xl={5 - defi.OA} xs={95} f={defi.f} ecran={false} rayons={!!(defi.verifie && defi.ok)} image={!!(defi.verifie && defi.ok)} virtuel={!!(defi.verifie && defi.ok)} montrerF={false} mode={defi.OAp < 0 && defi.verifie && defi.ok ? 'oeil' : 'ecran'} />
    : <div className="l1-pile"><Banc xo={5} xl={defi.xl} xs={defi.xs} f={defi.f} rayons={false} image={false} montrerF={false} deplacer={['l', 's']} onDeplacer={(nom, v) => { const q = deplacerPos({ xo: 5, xl: defi.xl, xs: defi.xs, f: defi.f, mode: 'ecran' }, nom, v); maj({ xl: q.xl, xs: q.xs }); }} />
      <EcranVu g={M.gamma(5 - defi.xl, M.conj(5 - defi.xl, defi.f))} diam={M.flou(5 - defi.xl, defi.f, defi.xs - defi.xl)} /></div>);

  // ---------- hypothèses ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Lentille mince</strong> utilisée dans les conditions de Gauss (rayons peu inclinés, proches de l’axe) : c’est là que la relation de conjugaison et les rayons particuliers sont valables. Pas d’aberrations.</li>
      <li><strong>Netteté</strong> : l’image est jugée nette si la tache lumineuse fait moins de {nb(M.LAT * 10, 1)}{NB}mm sur l’écran, avec une lentille de {nb(M.DIAM, 0)}{NB}cm de diamètre utile (choix de la simulation). Cette « latitude de mise au point » existe aussi au laboratoire.</li>
      <li><strong>Schéma</strong> : échelle horizontale du banc ; hauteurs agrandies pour la lisibilité.</li>
      <li><strong>Objet très éloigné</strong> : modélisé par un faisceau parallèle à l’axe (objet « à l’infini »).</li>
      <li><strong>Autocollimation</strong> : miroir plan proche de la lentille ; l’image revient dans le plan de l’objet seulement si l’objet est au foyer.</li>
      <li><strong>Séries de mesures</strong> : valeurs simulées. Autocollimation : latitude de mise au point (± 2 mm) et position du centre optique dans le support, mal connue à chaque remontage. Bessel : seule la latitude de mise au point sur chaque position joue. On suppose les mesures indépendantes et faites dans les mêmes conditions. s est l’écart-type expérimental (calculé avec N − 1) ; u = frac(s|√N) est l’incertitude-type sur la moyenne. Elle ne rend compte que des erreurs aléatoires : un décalage constant (erreur systématique) ne se voit pas dans la dispersion. Aucune loi (normale, Student) n’est utilisée : on n’élargit pas l’incertitude et on ne parle pas d’intervalle de confiance. Résultat écrit « valeur ; incertitude-type u », comme au lycée.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Avec l’écran : à quelle distance de la lentille l’image a-t-elle la même taille que l’objet ?</li>
        <li>Rapprochez l’objet du foyer F : que deviennent la position et la taille de l’image ?</li>
        <li>Avec le miroir : changez de lentille et refaites l’autocollimation. La distance trouvée change-t-elle ?</li>
        <li>Avec l’œil : quelle position de l’objet donne la plus grande image virtuelle ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>{F_CONJ}{F_GAMMA}
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>Objet avant F : image réelle, renversée, projetable. Objet entre F et la lentille : image virtuelle, droite (loupe).</li>
          <li>Autocollimation : image nette dans le plan de l’objet ⇒ f′ = distance objet-lentille.</li>
          <li>Bessel : f′ = frac(D² − d²|4 D), avec D &gt; 4 f′.</li>
        </ul></div>)}
    </Section>);

  const titres = ['1. Former une image', '2. Mesurer une focale', '3. La loupe'];
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .l1-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .l1-l1.cote { grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.4fr); }
        @media (max-width: 960px) { .l1-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        .l1-ex, .l1-cote { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 760px) { .l1-ex, .l1-cote { grid-template-columns: minmax(0, 2.6fr) minmax(0, 1fr); } }
        .l1-pile { display: grid; gap: 6px; grid-template-columns: minmax(0, 1fr); }
        .l1-deux { display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
        .l1-poignee:focus-visible .l1-anneau { stroke: #0f172a; stroke-width: 4; }
        .l1-pulse { animation: l1p 1.4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
        @keyframes l1p { 0%, 100% { opacity: .9; transform: scale(1); } 50% { opacity: .2; transform: scale(1.5); } }
        @media (prefers-reduced-motion: reduce) { .l1-pulse { animation: none; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Lentille mince : images, focométrie et loupe</h2>
        <BoutonsModes mode={mode} setMode={changerMode} />
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Sur un banc d’optique : former l’image d’un objet avec une <strong>lentille convergente</strong>, la calculer (relation de conjugaison, grandissement), <strong>mesurer une distance focale</strong> (autocollimation, Bessel) et comprendre l’image d’une <strong>loupe</strong>.</div>
      {enGuide && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
        {titres.map((n, i) => <button key={i} onClick={() => setParc(i + 1)} style={styleBouton(parc === i + 1, ORANGE_GUIDE)}>{n}{[g1, g2, g3][i].etape > 0 ? ` (étape ${[g1, g2, g3][i].etape + 1})` : ''}</button>)}
      </div>}
      {!enExplore && <div className={`l1-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours rang={parc} total={3} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin} /></div> : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'image' ? suiviA : suiviB} /></div>}</div> : null}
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
