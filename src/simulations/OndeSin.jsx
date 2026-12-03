import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section,
  BoutonsModes, ORANGE_GUIDE, avecIndices, lireNombre, ARetenir, IndiceDefi, Frac } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./ondeSinModele";
import { QCM } from "./ondeSinQcm";
import { OndeSinExplore } from "./OndeSinExplore";
import { ScenePeriodique, ScenePuissance, SvgDoublePeriodeCarte, SvgRelationsCarte, SvgSourceMilieuCarte, SvgPuissanceCarte, fr, C } from "./OndeSinSchemas";
import { useLecture, BarreLecture } from "./exploAnim";
import { useHorloge } from "./EtatEnthalpieSchemas";

const SIM_ID = 383, CLE_GUIDE = 'ondesin-guide-v1';
declarerDefis(SIM_ID, [['lecture', 'Lire la période et la longueur d’onde, en déduire f et v'], ['puissance', 'Relier la puissance moyenne et l’amplitude (P proportionnelle à A²)']]);

// ====================================================
//  SIM 383 — ONDE PROGRESSIVE SINUSOÏDALE : DOUBLE PÉRIODICITÉ, LONGUEUR D'ONDE ET PUISSANCE (TSTL, SPCL, Ondes, séquence 3).
//  Capacités visées (jamais affichées) : caractériser une onde progressive sinusoïdale par fréquence, période, longueur d'onde, célérité, amplitude ;
//  distinguer périodicités temporelle et spatiale ; exprimer et exploiter λ = v·T = v / f ; relier la puissance moyenne transportée au carré de
//  l'amplitude ; énergie d'un photon E = h f. Situations hors documents du cours (corde, haut-parleur, lumière monochromatique).
//  Modèle : ondeSinModele.js (+ test). Les ultrasons à 40 kHz, la cuve à ondes et le chant d'un élève du cours ne sont pas repris.
// ====================================================
const puces = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const liste = { margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 };
const lbl = { fontSize: 14, color: KIT.txt, lineHeight: 1.5 };
const IDS = ['lire', 'T', 'lambda', 'f', 'double', 'v', 'freq2', 'air', 'lumiere', 'photon', 'amp', 'puissance', 'bilan'];
const G = { A: 2, T: 0.4, lam: 0.8, L: 2, tMax: 3, xP: 0.4, xQ: 2.0 }, V_G = M.celerite(G.lam, G.T);
const P_CM = cm => M.puissanceCorde(cm / 100, 2.5, M.V_CORDE) * 1e3;
const P1 = P_CM(1), P2 = P_CM(2), P25 = P_CM(2.5), P3 = P_CM(3);
const LAM_AIR = M.longueurOnde(343, 1000), LAM_LUM = M.longueurOnde(M.C, 6.00e14) * 1e9, E_PH = M.energiePhoton(6.00e14) * 1e19;

function Donnees({ lignes }) {
  return (
    <table style={{ borderCollapse: 'collapse', margin: '0 auto', fontSize: 14 }}>
      <tbody>{lignes.map(([a, b]) => <tr key={a}><td style={{ padding: '4px 10px', color: KIT.txt2 }}>{a}</td><td style={{ padding: '4px 10px', fontFamily: 'ui-monospace, monospace', textAlign: 'right' }}>{b}</td></tr>)}</tbody>
    </table>);
}

export function SimulationOndeSin() {
  const [mode, setMode] = useState(() => modeOuverture(CLE_GUIDE));
  useSignalerMode(mode);
  const [suiviA, noterA] = useCompteurDefi(), [suiviB, noterB] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE_GUIDE, { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null);
  const [ouv, setOuv] = useState({});
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const L = useLecture(G.tMax, enGuide), h = useHorloge(enGuide);
  const bascule = k => setOuv(o => ({ ...o, [k]: !o[k] }));
  const etape = guide.etape;
  const idEtape = IDS[Math.min(etape, IDS.length - 1)];
  const deja = id => etape >= IDS.indexOf(id);

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const ETAPES = [
    { id: 'lire', titre: 'Deux représentations d’une même onde', focus: ['scene'],
      texte: <>Une source fait osciller de façon sinusoïdale l’extrémité gauche d’une corde (le vibreur gris) : une <strong>onde progressive sinusoïdale</strong> se propage le long de la corde. En haut, la <strong>forme de la corde</strong> (position <em>x</em> en mètres) ; en bas, le <strong>mouvement du point P</strong>, en orange, au cours du temps (<em>t</em> en secondes). Les valeurs de <em>s</em> sont en centimètres. Regarde l’onde avancer, puis fige-la avec Pause pour lire les graphiques.</>,
      tache: { type: 'qcm', q: 'Quel graphique faut-il utiliser pour lire une durée, la période T ?', ...QCM.lire,
        expl: 'Une durée se lit sur un axe des temps : le graphique du bas, qui montre le mouvement du point P en fonction du temps. Le graphique du haut a pour axe horizontal la position x : il donne des distances.', indice: 'Une période est une durée : sur quel axe lit-on des secondes ?' } },
    { id: 'T', titre: 'La période temporelle', focus: ['scene'],
      texte: <>Le point P reproduit son mouvement à l’identique au bout d’une durée minimale : la <strong>période T</strong>. Sur le graphique du bas, on la lit entre deux points identiques successifs de la courbe, par exemple deux crêtes (deux sommets) successives.</>,
      tache: { type: 'num', q: 'Période T de l’onde (en s)', carnet: 'Période T', unite: 's', vrai: G.T, tol: 0.1, cs: 2,
        pieges: [[0.8, 'Tu as lu deux périodes : prends deux crêtes successives.'], [0.2, 'Tu as lu une demi-période (d’une crête à un creux).'], [2.5, 'C’est la fréquence 1/T ; on demande la période, en secondes.']],
        calcul: () => ['Deux crêtes successives du graphique du bas sont à t = 0,30 s et à t = 0,70 s.', 'T = 0,70 − 0,30 = 0,40 s.'], expl: 'T = 0,70 − 0,30 = 0,40 s.', indice: 'Repère deux sommets successifs de la courbe orange et lis leurs instants.' } },
    { id: 'lambda', titre: 'La longueur d’onde', focus: ['scene'],
      texte: <>À un instant donné, la corde présente un motif qui se répète à l’identique le long de la corde. La plus petite distance au bout de laquelle il se reproduit est la <strong>longueur d’onde λ</strong>. Elle se lit sur le graphique du haut, de préférence quand l’animation est terminée (<em>t</em> = 3,0 s).</>,
      tache: { type: 'num', q: 'Longueur d’onde λ (en m)', carnet: 'Longueur d’onde λ', unite: 'm', vrai: G.lam, tol: 0.1, cs: 2,
        pieges: [[1.6, 'Tu as lu deux longueurs d’onde : prends deux crêtes successives.'], [0.4, 'Tu as lu une demi-longueur d’onde (d’une crête à un creux).']],
        calcul: () => ['Deux crêtes successives de la corde sont en x = 0,20 m et x = 1,00 m (instant t = 3,0 s).', 'λ = 1,00 − 0,20 = 0,80 m.'], expl: 'λ = 1,00 − 0,20 = 0,80 m.', indice: 'Repère deux sommets successifs de la corde et lis leurs positions sur l’axe des x.' } },
    { id: 'f', titre: 'La fréquence', focus: ['scene'],
      texte: <>La <strong>fréquence</strong> <em>f</em> est le nombre de périodes par seconde : <em>f</em> = <Frac haut={<>1</>} bas={<><em>T</em></>}/>, en hertz (Hz). Les repères violets λ et T de la figure montrent ce que tu viens de lire. On rappelle : T = 0,40 s.</>,
      tache: { type: 'num', q: 'Fréquence f de l’onde (en Hz)', carnet: 'Fréquence f', unite: 'Hz', vrai: M.frequence(G.T), tol: 0.01, cs: 2,
        pieges: [[0.4, 'f est l’inverse de T : f = 1 divisé par T.'], [1.25, 'Ne divise pas par 2T : f = 1 / T.']],
        calcul: () => ['f = frac(1|T) = frac(1|0,40 s)', 'f = 2,5 Hz.'], expl: 'f = frac(1|0,40) = 2,5 Hz.', indice: 'La fréquence est l’inverse de la période : f = 1 / T.' } },
    { id: 'double', titre: 'Deux périodicités', focus: ['scene'],
      texte: <>La corde est <strong>périodique dans l’espace</strong> (motif de longueur λ = 0,80 m) et le point P est <strong>périodique dans le temps</strong> (période T = 0,40 s) : c’est la double périodicité d’une onde progressive sinusoïdale. Le point Q, en vert, est à <em>x</em> = 2,00 m, soit 1,60 m = 2 λ de P ; son mouvement est tracé en vert pointillé.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire des mouvements de P et de Q ?', ...QCM.double,
        expl: 'Q est à une distance de P égale à 2 λ, un nombre entier de longueurs d’onde : l’onde met 2 T pour aller de P à Q, donc Q reproduit le mouvement de P avec un retard de deux périodes, c’est-à-dire qu’ils sont en phase une fois l’onde arrivée en Q (les deux courbes se superposent).', indice: 'Combien de périodes l’onde met-elle pour parcourir 2 λ ?' } },
    { id: 'v', titre: 'La célérité', focus: ['scene'],
      retenirTitre: 'À retenir : la double périodicité',
      retenir: <>
        <SvgDoublePeriodeCarte/>
        <ul style={puces}>
          <li>Une onde progressive sinusoïdale est périodique dans le <strong>temps</strong> (T) et dans l’<strong>espace</strong> (λ).</li>
          <li>Deux points distants d’un nombre entier de λ sont dans le même état vibratoire.</li>
        </ul></>,
      texte: <>La longueur d’onde est la distance parcourue par l’onde pendant une période : λ = 0,80 m et T = 0,40 s. La célérité est la distance parcourue divisée par la durée du parcours.</>,
      tache: { type: 'num', q: 'Célérité v de l’onde dans la corde (en m/s)', carnet: 'Célérité v', unite: 'm/s', vrai: V_G, tol: 0.01, cs: 2,
        pieges: [[0.32, 'Ne multiplie pas λ par T : v = λ divisé par T.'], [0.5, 'Tu as divisé T par λ : vérifie l’unité (m/s).']],
        calcul: () => ['v = frac(λ|T) = frac(0,80 m|0,40 s)', 'v = 2,0 m/s.'], expl: 'v = frac(0,80|0,40) = 2,0 m/s.', indice: 'Distance parcourue en une période : λ ; durée : T.' } },
    { id: 'freq2', titre: 'Source et milieu', focus: ['scene'],
      retenirTitre: 'À retenir : les relations de base',
      retenir: <>
        <SvgRelationsCarte/>
        <ul style={puces}>
          <li>f = 1 / T ; λ = v · T = v / f.</li>
          <li>La célérité v dépend du milieu ; la fréquence f est imposée par la source.</li>
        </ul></>,
      texte: <>Sur la même corde (la célérité reste v = 2,0 m/s), on double la fréquence de la source : on passe de 2,5 Hz à 5,0 Hz.</>,
      tache: { type: 'qcm', q: 'Que devient la longueur d’onde ?', ...QCM.freq2,
        expl: 'La corde impose v, qui ne change pas ; la source impose f, qui double. Comme λ = v / f, la longueur d’onde est divisée par 2 : 0,40 m. Plus la source oscille vite, plus les crêtes sont serrées.', indice: 'λ = v / f : v est inchangée, f double.' } },
    { id: 'air', titre: 'Le son dans l’air', focus: ['scene'],
      texte: <>Les mêmes relations valent pour une onde sonore : la grandeur qui oscille est alors la pression de l’air et l’onde est longitudinale. Un son pur de fréquence <strong>1,00 kHz</strong> (1000 Hz) se propage dans l’air à 20 °C, où la célérité du son est <strong>343 m/s</strong>. Le tableau donne les ordres de grandeur dans d’autres milieux.</>,
      tache: { type: 'num', q: 'Longueur d’onde de ce son dans l’air (en m)', carnet: 'Longueur d’onde dans l’air', unite: 'm', vrai: LAM_AIR, tol: 0.01, cs: 3,
        pieges: [[343 * 1000, 'On divise la célérité par la fréquence : λ = v / f.'], [1000 / 343, 'Tu as divisé f par v : λ = v / f.'], [LAM_AIR * 100, 'Le résultat est demandé en mètres.']],
        calcul: () => ['λ = frac(v|f) = frac(343 m/s|1000 Hz)', 'λ = 0,343 m.'], expl: 'λ = frac(343|1000) = 0,343 m.', indice: 'λ = v / f, avec f en hertz.' } },
    { id: 'lumiere', titre: 'La lumière, une onde électromagnétique', focus: ['scene'],
      retenirTitre: 'À retenir : la source impose f, le milieu impose v',
      retenir: <>
        <SvgSourceMilieuCarte/>
        <ul style={puces}>
          <li>Quand l’onde change de milieu, f ne change pas : v et λ changent.</li>
          <li>Les ordres de grandeur de v : environ 340 m/s dans un gaz, 1500 m/s dans un liquide, 5000 m/s dans un solide.</li>
        </ul></>,
      texte: <>Une onde électromagnétique se propage aussi dans le vide, avec la célérité <strong>c = 3,00 × 10⁸ m/s</strong>, et les mêmes relations s’appliquent. Une lumière monochromatique a pour fréquence <strong>6,00 × 10¹⁴ Hz</strong>. Dans le vide : λ = <Frac haut={<>c</>} bas={<><em>f</em></>}/>.</>,
      tache: { type: 'num', q: 'Longueur d’onde de cette lumière dans le vide (en nm)', carnet: 'Longueur d’onde de la lumière', unite: 'nm', vrai: LAM_LUM, tol: 0.01, cs: 3,
        pieges: [[5.00e-7, 'Convertis en nanomètres : 1 m = 10⁹ nm.'], [5.00e-7 * 1e6, 'Tu as converti en micromètres : 1 m = 10⁹ nm.']],
        calcul: () => ['λ = frac(c|f) = frac(3,00 × 10⁸ m/s|6,00 × 10¹⁴ Hz)', 'λ = 5,00 × 10⁻⁷ m = 500 nm.'], expl: 'λ = frac(3,00 × 10⁸|6,00 × 10¹⁴) = 5,00 × 10⁻⁷ m = 500 nm.', indice: 'λ = c / f ; 1 nm = 10⁻⁹ m.' } },
    { id: 'photon', titre: 'L’énergie d’un photon', focus: ['scene'],
      texte: <>Dans le modèle quantique, l’énergie transportée par une onde électromagnétique est portée par des <strong>photons</strong> : un photon de fréquence <em>f</em> transporte l’énergie <strong>E = h · f</strong>, avec la constante de Planck <em>h</em> = 6,63 × 10⁻³⁴ J·s. Prends la lumière de fréquence 6,00 × 10¹⁴ Hz.</>,
      tache: { type: 'num', q: 'Énergie d’un photon de cette lumière (en 10⁻¹⁹ J)', carnet: 'Énergie du photon', unite: '× 10⁻¹⁹ J', vrai: E_PH, tol: 0.01, cs: 3,
        pieges: [[3.98e-19, 'Donne la valeur en unités de 10⁻¹⁹ J : écris 3,98, pas 3,98 × 10⁻¹⁹.'], [M.H / 6.00e14 * 1e19, 'On multiplie h par f.']],
        calcul: () => ['E = h · f = 6,63 × 10⁻³⁴ J·s × 6,00 × 10¹⁴ Hz', 'E = 3,98 × 10⁻¹⁹ J.'], expl: 'E = 6,63 × 10⁻³⁴ × 6,00 × 10¹⁴ = 3,98 × 10⁻¹⁹ J.', indice: 'E = h · f ; additionne les exposants de 10 : −34 + 14 = −20, puis ajuste le facteur.' } },
    { id: 'amp', titre: 'L’amplitude et la puissance', focus: ['scene'],
      texte: <>L’<strong>amplitude</strong> A d’une onde sinusoïdale est la valeur maximale du signal (ici l’écart maximal de la corde). Sur la même corde et à la même fréquence, un wattmètre mesure la <strong>puissance moyenne transportée</strong> : <strong>{fr(P1, 2)} mW</strong> pour A = 1,0 cm et <strong>{fr(P2, 2)} mW</strong> pour A = 2,0 cm.</>,
      tache: { type: 'qcm', q: 'Que mesurerait-il pour A = 3,0 cm ?', ...QCM.amp,
        expl: `Quand A passe de 1 à 2, la puissance est multipliée par 4 (et non par 2) : elle est proportionnelle au carré de A. Pour A = 3,0 cm : 3² = 9 fois la puissance à 1 cm, soit 9 × ${fr(P1, 2)} ≈ ${fr(P3, 1)} mW.`, indice: 'Compare les puissances pour 1 cm et 2 cm : par quel facteur la puissance est-elle multipliée quand A double ?' } },
    { id: 'puissance', titre: 'Utiliser la proportionnalité au carré', focus: ['scene'],
      texte: <>Pour une corde et une fréquence données, la puissance moyenne est <strong>proportionnelle au carré de l’amplitude</strong> : <em>P</em> = <em>k</em> · <em>A</em>². Une onde d’amplitude A = 2,0 cm transporte {fr(P2, 2)} mW. On veut transporter {fr(P25, 2)} mW avec la même corde, à la même fréquence.</>,
      tache: { type: 'num', q: 'Quelle amplitude faut-il (en cm) ?', carnet: 'Amplitude pour 7,71 mW', unite: 'cm', vrai: 2.5, tol: 0.02, cs: 2,
        pieges: [[2 * P25 / P2, 'P est proportionnelle à A², pas à A : A′ = A multiplié par la racine carrée du rapport des puissances.'], [2 * (P25 / P2) ** 2, 'On prend la racine carrée du rapport des puissances, pas son carré.']],
        calcul: () => ['frac(P′|P) = (frac(A′|A))², donc A′ = A × √(frac(P′|P)).', 'A′ = 2,0 × √(frac(7,71|4,93)) = 2,0 × 1,25 = 2,5 cm.'], expl: 'A′ = 2,0 × √(7,71 / 4,93) = 2,0 × 1,25 = 2,5 cm.', indice: 'Le rapport des puissances est le carré du rapport des amplitudes : A′ / A = √(P′ / P).' } },
    { id: 'bilan', titre: 'Le bilan', focus: [],
      retenirTitre: 'À retenir : puissance et amplitude',
      retenir: <>
        <SvgPuissanceCarte/>
        <ul style={puces}>
          <li>Pour un même milieu et une même fréquence : <strong>P proportionnelle à A²</strong>.</li>
          <li>Amplitude × 2 : puissance × 4 ; amplitude × 3 : puissance × 9.</li>
        </ul></>,
      texte: <>Tu sais lire la période et la longueur d’onde sur deux graphiques, relier f, T, λ et v, expliquer ce qui change (ou non) quand l’onde change de milieu, calculer l’énergie d’un photon et utiliser la proportionnalité entre la puissance moyenne et le carré de l’amplitude. Explore l’onde et le wattmètre, ou relève les défis.</> },
  ];
  const hl = id => enGuide && ETAPES[Math.min(etape, ETAPES.length - 1)].focus.includes(id);
  const cadre = id => hl(id) ? { outline: `3px dashed ${ORANGE_GUIDE}`, outlineOffset: 3, borderRadius: 10 } : {};
  const periodique = (xQ) => (
    <>
      <ScenePeriodique A={G.A} T={G.T} lam={G.lam} t={L.t} L={G.L} tMax={G.tMax} Smax={3} xP={G.xP} xQ={xQ} marques={deja('f')}
        titreCorde={`La corde à l’instant t = ${fr(L.t, 2)} s`} titreTemps="Le mouvement du point P (en orange)"
        aria={`Corde parcourue par une onde sinusoïdale, à l’instant ${fr(L.t, 2)} seconde, et graphique du mouvement du point P en fonction du temps.`}/>
      <BarreLecture L={L} tFin={G.tMax} libelle="▶ Rejouer l’onde"/>
    </>);
  const sceneDe = id => {
    switch (id) {
      case 'lire': case 'T': case 'lambda': case 'f': case 'v': case 'freq2': return { t: 'Une onde sinusoïdale sur une corde', e: periodique(null) };
      case 'double': return { t: 'Une onde sinusoïdale sur une corde', e: periodique(G.xQ) };
      case 'air': return { t: 'Célérité du son : ordres de grandeur', e: <Donnees lignes={[['gaz : l’air à 20 °C', '343 m/s'], ['liquide : l’eau', '≈ 1,5 × 10³ m/s'], ['solide : l’acier', '≈ 5,9 × 10³ m/s']]}/> };
      case 'lumiere': case 'photon': return { t: 'Données', e: <Donnees lignes={[['célérité de la lumière dans le vide c', '3,00 × 10⁸ m/s'], ['constante de Planck h', '6,63 × 10⁻³⁴ J·s']]}/> };
      case 'amp': return { t: 'Trois ondes de même fréquence, sur la même corde', e: <ScenePuissance lignes={[{ A: 1, P: P1, coul: C.corde, etiquette: 'A = 1,0 cm' }, { A: 2, P: P2, coul: C.violet, etiquette: 'A = 2,0 cm' }, { A: 3, P: null, coul: C.ambre, etiquette: 'A = 3,0 cm' }]} t={2.2 + h} Pmax={12} Smax={4.2} aria="Trois cordes parcourues par des ondes d’amplitude 1, 2 et 3 centimètres ; le wattmètre indique 1,23 milliwatt et 4,93 milliwatt pour les deux premières, la troisième est à déterminer."/> };
      case 'puissance': return { t: 'Deux ondes sur la même corde', e: <ScenePuissance lignes={[{ A: 2, P: P2, coul: C.violet, etiquette: 'A = 2,0 cm' }, { A: null, P: P25, coul: C.ambre, etiquette: 'A′ = ? cm' }]} t={2.2 + h} Pmax={10} Smax={4.2} aria="Une corde d’amplitude 2 centimètres transportant 4,93 milliwatt ; une seconde onde, d’amplitude inconnue, doit transporter 7,71 milliwatt."/> };
      default: return null;
    }
  };
  const SC = sceneDe(idEtape);
  const scene = SC && (<div style={{ ...styleBoite, ...cadre('scene') }}><div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>{SC.t}</div>{SC.e}</div>);

  // ════════════════ DÉFIS ════════════════
  const nouveauDefi = type => setDefi(type === 'lecture'
    ? { ...M.tirageDefiLecture(), type, reps: { T: '', lam: '', f: '', v: '' }, verifie: false, corr: false }
    : { ...M.tirageDefiPuissance(), type, reps: { r: '' }, verifie: false, corr: false });
  function changerMode(md) { setMode(md); if (md === 'defi' && !defi) nouveauDefi('lecture'); }
  const val = s => lireNombre(String(s));
  const tol = (x, vrai, r) => Number.isFinite(x) && Math.abs(x - vrai) <= r * vrai;
  const okLecture = x => { const T = val(x.reps.T), lam = val(x.reps.lam), f = val(x.reps.f), v = val(x.reps.v);
    return { T: tol(T, x.T, 0.12), lam: tol(lam, x.lam, 0.12), f: tol(f, x.f, 0.12) || (tol(T, x.T, 0.12) && tol(f, 1 / T, 0.03)), v: tol(v, x.v, 0.15) || (tol(T, x.T, 0.12) && tol(lam, x.lam, 0.12) && tol(v, lam / T, 0.03)) }; };
  const okPuiss = x => { const r = val(x.reps.r); return tol(r, x.sens === 'direct' ? x.P2 : x.A2, 0.03); };
  const verifier = () => {
    const x = defi, ok = x.type === 'lecture' ? Object.values(okLecture(x)).every(Boolean) : okPuiss(x);
    setDefi(y => ({ ...y, verifie: true, ok })); (x.type === 'lecture' ? noterA : noterB)(ok);
  };
  const change = (cle, v) => setDefi(x => ({ ...x, reps: { ...x.reps, [cle]: v }, verifie: false, corr: false }));
  const diagnostic = () => {
    const x = defi, m = [];
    if (x.type === 'lecture') {
      const o = okLecture(x), T = val(x.reps.T), lam = val(x.reps.lam), v = val(x.reps.v);
      if (!o.T) m.push(tol(T, 2 * x.T, 0.12) ? 'La période se lit entre deux crêtes SUCCESSIVES du graphique du bas : tu as lu deux périodes.' : 'La période T est une durée : lis-la sur le graphique du bas, entre deux crêtes successives.');
      if (!o.lam) m.push(tol(lam, 2 * x.lam, 0.12) ? 'La longueur d’onde se lit entre deux crêtes SUCCESSIVES de la corde : tu as lu deux longueurs d’onde.' : 'La longueur d’onde λ est une distance : lis-la sur le graphique du haut, entre deux crêtes successives.');
      if (!o.f) m.push('La fréquence est l’inverse de la période : f = 1 / T.');
      if (!o.v) m.push(Number.isFinite(T) && Number.isFinite(lam) && tol(v, lam * T, 0.05) ? 'La célérité est la longueur d’onde divisée par la période : v = λ / T, pas leur produit.' : 'La célérité v = λ / T (ou v = λ · f).');
      return m;
    }
    const r = val(x.reps.r);
    if (x.sens === 'direct') { if (tol(r, x.P1 * x.A2 / x.A1, 0.03)) return ['La puissance est proportionnelle au CARRÉ de l’amplitude : P₂ = P₁ × (A₂ / A₁)².']; return ['P₂ = P₁ × (A₂ / A₁)², avec le rapport des amplitudes au carré.']; }
    if (tol(r, x.A1 * x.P2 / x.P1, 0.03)) return ['P est proportionnelle à A², pas à A : A₂ = A₁ × √(P₂ / P₁).'];
    return ['A₂ / A₁ = √(P₂ / P₁) : le rapport des amplitudes est la racine carrée du rapport des puissances.'];
  };
  const correction = () => {
    const x = defi;
    if (x.type === 'lecture') return `T = ${fr(x.T, 2)} s et λ = ${fr(x.lam, 2)} m, donc f = 1 / T = ${fr(x.f, 2)} Hz et v = λ / T = ${fr(x.v, 2)} m/s.`;
    return x.sens === 'direct' ? `P₂ = P₁ (A₂ / A₁)² = ${fr(x.P1, 1)} × (${fr(x.A2, 2)} / ${fr(x.A1, 1)})² = ${fr(x.P2, 2)} mW.` : `A₂ = A₁ √(P₂ / P₁) = ${fr(x.A1, 1)} × √(${fr(x.P2, 2)} / ${fr(x.P1, 1)}) = ${fr(x.A2, 2)} cm.`;
  };
  const champ = (cle, nom, id, u) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8, fontSize: 14 }}>
      <label htmlFor={id}>{nom} =</label>
      <input id={id} value={defi.reps[cle]} onKeyDown={ev => ev.key === 'Enter' && document.getElementById('os-verif')?.click()} onChange={ev => change(cle, ev.target.value)}
        style={{ width: 110, padding: '5px 8px', borderRadius: 6, border: `1.5px solid ${defi.verifie ? ((defi.type === 'lecture' ? okLecture(defi)[cle] : defi.ok) ? '#15803d' : '#dc2626') : KIT.bord}`, fontSize: 14 }}/> {u}
    </div>);
  const voletDefi = defi && (
    <div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
        {[['lecture', 'Lire T et λ'], ['puissance', 'Puissance et amplitude']].map(([ty, l]) => <button key={ty} onClick={() => nouveauDefi(ty)} aria-pressed={defi.type === ty} style={stylePetitBouton(defi.type === ty, '#0e7490')}>{l}</button>)}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>{defi.type === 'lecture' ? 'Défi : lire une onde sur ses deux graphiques' : 'Défi : la puissance transportée'}</div>
      {defi.type === 'lecture' ? <>
        <div style={{ ...lbl, marginBottom: 8 }}>Une onde sinusoïdale se propage sur une corde. Lis la période <em>T</em> et la longueur d’onde <em>λ</em> sur les graphiques, puis calcule la fréquence <em>f</em> et la célérité <em>v</em> (2 chiffres significatifs).</div>
        <ScenePeriodique A={defi.A} T={defi.T} lam={defi.lam} t={(4 + defi.k / 4) * defi.T} L={4 * defi.lam} tMax={4 * defi.T} Smax={3} xP={defi.lam / 4}
          titreCorde="La corde à un instant donné (s en fonction de x)" titreTemps={`Le mouvement du point P, à x = ${fr(defi.lam / 4, 2)} m (s en fonction de t)`} aria="Deux graphiques d’une onde sinusoïdale sur une corde : la forme de la corde en fonction de x et le mouvement d’un point en fonction du temps."/>
        <div style={{ marginTop: 10 }}>{champ('T', 'T', 'os-t', 's')}{champ('lam', 'λ', 'os-l', 'm')}{champ('f', 'f', 'os-f', 'Hz')}{champ('v', 'v', 'os-v', 'm/s')}</div>
        <IndiceDefi cache={false}>T : durée entre deux crêtes successives (graphique du bas) ; λ : distance entre deux crêtes successives (graphique du haut) ; f = 1 / T ; v = λ / T.</IndiceDefi>
      </> : <>
        <div style={{ ...lbl, marginBottom: 8 }}>Même corde, même fréquence. Une onde d’amplitude <strong>A₁ = {fr(defi.A1, 1)} cm</strong> transporte une puissance moyenne <strong>P₁ = {fr(defi.P1, 1)} mW</strong>. {defi.sens === 'direct' ? <>Quelle puissance transporte une onde d’amplitude <strong>A₂ = {fr(defi.A2, 2)} cm</strong> ?</> : <>Quelle amplitude <strong>A₂</strong> faut-il pour transporter <strong>P₂ = {fr(defi.P2, 2)} mW</strong> ?</>} (2 chiffres significatifs)</div>
        <ScenePuissance lignes={[{ A: defi.A1, P: defi.P1, coul: C.corde, etiquette: `A₁ = ${fr(defi.A1, 1)} cm` }, defi.sens === 'direct' ? { A: defi.A2, P: null, coul: C.violet, etiquette: `A₂ = ${fr(defi.A2, 2)} cm` } : { A: null, P: defi.P2, coul: C.violet, etiquette: 'A₂ = ? cm' }]}
          t={2.2 + h} Pmax={Math.max(defi.P1, defi.sens === 'inverse' ? defi.P2 : defi.P1 * 1.2)} Smax={Math.max(defi.A1, defi.sens === 'direct' ? defi.A2 : defi.A1) * 1.15} aria="Deux cordes parcourues par des ondes sinusoïdales ; la puissance de la première est donnée, celle de la seconde est à déterminer ou à produire."/>
        <div style={{ marginTop: 10 }}>{defi.sens === 'direct' ? champ('r', 'P₂', 'os-r', 'mW') : champ('r', 'A₂', 'os-r', 'cm')}</div>
        <IndiceDefi cache={false}>P est proportionnelle à A² : P₂ / P₁ = (A₂ / A₁)².</IndiceDefi>
      </>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button id="os-verif" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
        <button onClick={() => nouveauDefi(defi.type)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      </div>
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, lineHeight: 1.5 }}>
        {defi.ok ? <div style={{ fontWeight: 700, color: '#15803d' }}>✓ Correct.</div> : <>
          <div style={{ fontWeight: 700, color: '#dc2626' }}>✗ Pas tout à fait.</div>
          <ul style={{ margin: '4px 0 0', paddingLeft: 18, color: KIT.txt }}>{diagnostic().map((m, i) => <li key={i}>{avecIndices(m)}</li>)}</ul>
          {defi.corr ? <div style={{ ...styleBoite, marginTop: 6, color: KIT.txt }}>{correction()}</div>
            : <button onClick={() => setDefi(x => ({ ...x, corr: true }))} style={{ ...stylePetitBouton(false), marginTop: 6 }}>Voir la correction</button>}
        </>}
      </div>}
    </div>);

  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Modèle</strong> : onde progressive sinusoïdale à une dimension, dans un milieu sans atténuation et non dispersif ; s(x, t) = A sin(2π(t / T − x / λ)) à partir de l’instant où l’onde arrive en x, le point restant au repos avant. Les graphiques sont en régime établi : l’onde a eu le temps de se propager sur tout le milieu considéré.</li>
      <li><strong>Célérité</strong> : fixée par le milieu (ici la tension de la corde), indépendante de la fréquence et de l’amplitude ; <strong>fréquence</strong> : fixée par la source et inchangée quand l’onde change de milieu. La corde du parcours (v = 2,0 m/s) et les valeurs 1, 2 et 4 m/s de l’exploration sont des choix de la simulation.</li>
      <li><strong>Son et lumière</strong> : célérité du son 343 m/s dans l’air à 20 °C, environ 1,5 × 10³ m/s dans l’eau et 5,9 × 10³ m/s dans l’acier (ordres de grandeur) ; c = 3,00 × 10⁸ m/s dans le vide ; h = 6,63 × 10⁻³⁴ J·s. Pour une onde sonore, le signal est la pression acoustique et l’onde est longitudinale : les relations λ = v · T sont les mêmes.</li>
      <li><strong>Amplitude et puissance</strong> : l’amplitude est celle du signal (écart maximal de la corde, pression maximale…). À milieu et fréquence fixés, la puissance moyenne transportée est proportionnelle à A² (programme). Les milliwatts affichés viennent de P = ½ μ v ω² A² pour une corde de masse linéique μ = 50 g/m tendue pour v = 2,0 m/s, avec f = 2,5 Hz : cette formule n’est pas à connaître ; ce sont des valeurs choisies pour la simulation. L’hypothèse de petites amplitudes (milieu linéaire) est nécessaire.</li>
      <li><strong>Lectures sur les graphiques</strong> : on lit les positions et les instants des crêtes à la précision de la grille ; une tolérance de 12 % est acceptée dans les défis.</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={!!ouv.hypo} onBascule={() => bascule('hypo')}>{hypotheses}</Section></div>);
  const finParcours = (<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
    <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
    <button onClick={() => changerMode('defi')} style={styleBouton(true, '#0e7490')}><Pic n="target"/>Défis</button></span>);
  const aEssayer = (
    <ul style={liste}>
      <li>Double la fréquence sans toucher à la célérité : que deviennent T et λ ? Que devient la célérité mesurée par λ / T ?</li>
      <li>Place P à une distance égale à 1 λ de la source, puis à 1,5 λ : dans quel état est-il par rapport à la source ?</li>
      <li>Passe la célérité de 2 à 4 m/s sans changer f : la forme de la corde change-t-elle ? Et le mouvement de P ?</li>
      <li>Puissance : quelle amplitude donne une puissance 4 fois plus grande que la référence ? Et 9 fois ?</li>
    </ul>);
  const retenirExplore = (
    <ARetenir>
      <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
        <li>Période T (temps) et longueur d’onde λ (espace) : double périodicité</li>
        <li>f = 1 / T ; λ = v · T = v / f ; la source impose f, le milieu impose v</li>
        <li>P proportionnelle à A² (même milieu, même fréquence) ; E = h · f pour un photon</li>
      </ul>
    </ARetenir>);

  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .os-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        .os-l1.cote { grid-template-columns: minmax(0, 2fr) minmax(300px, 1fr); }
        @media (min-width: 901px) { .os-l1.cote .os-carte { order: 2; } .os-l1.cote .os-main { order: 1; } }
        @media (max-width: 900px) { .os-l1.cote { grid-template-columns: minmax(0, 1fr); } }
        @media (prefers-reduced-motion: no-preference) { .os-in { animation: os-fondu 0.35s ease-out; } @keyframes os-fondu { from { opacity: 0; } to { opacity: 1; } } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Onde progressive sinusoïdale : double périodicité, longueur d’onde et puissance</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Une onde progressive sinusoïdale est <strong>périodique dans le temps</strong> (période <em>T</em>) et <strong>dans l’espace</strong> (longueur d’onde <em>λ</em>) ; la <strong>puissance</strong> qu’elle transporte dépend du carré de son <strong>amplitude</strong>.</div>
      {!enExplore && <div className={`os-l1${enGuide ? ' cote' : ''}`}>
        {enGuide && <div className="os-carte"><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>}
        <div className="os-main">
          {enDefi && defi && <div style={{ ...styleBoite, marginBottom: 12 }}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${defi.type}`} etat={defi.type === 'lecture' ? suiviA : suiviB}/></div>}
          {enGuide && scene && <div className="os-in" key={idEtape === 'lire' || idEtape === 'T' || idEtape === 'lambda' || idEtape === 'f' || idEtape === 'v' || idEtape === 'freq2' ? 'corde' : idEtape}>{scene}</div>}
        </div>
      </div>}
      {enExplore && <>
        <div style={{ marginBottom: 12 }}><OndeSinExplore/></div>
        <Section titre="À essayer" ouvert={!!ouv.essayer} onBascule={() => bascule('essayer')}>{aEssayer}</Section>
        <Section titre="À retenir" ouvert={!!ouv.retenir} onBascule={() => bascule('retenir')}>{retenirExplore}</Section>
      </>}
      {(enExplore || enDefi || (enGuide && deja('bilan'))) && <div style={{ marginTop: 4 }}>{panneauHypo}</div>}
    </div>
  );
}
