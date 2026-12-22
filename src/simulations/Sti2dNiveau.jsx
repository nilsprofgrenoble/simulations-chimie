import { useState, useRef } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, LigneMesure,
  IndiceDefi, indicesProfond, lireNombre, accepte, diagnostiquer, VoirCorrection, Formule, Frac } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit, coordSvg, Seg } from "./exploAnim";
import { StyleForces, useHorloge } from "./Sti1ForcesScenes";
import * as M from "./sti2dNiveauModele";
import { Ecoute } from "./Sti2dSonCommun";
import { SceneSalle, Echelle, Oreille, Fiche, oreilleF, SvgCarteNiveau, SvgCarteSources, SvgCarteLimite, SvgCarteOreille, SvgCarteBouchon, BLEU, VERT, ORANGE, ROUGE, VIOLET } from "./Sti2dNiveauScenes";

// ====================================================
// SIM 475 — « Niveau sonore : décibels, oreille et protection auditive » (Tle STI2D, « Ondes sonores »).
//  Capacités, sources et modèle : en-tête de sti2dNiveauModele.js. Une technicienne règle la sonorisation d'un concert en salle.
//  Notations (ordre d'apparition) : L (dB), I et I_0 (W·m⁻²), f (Hz).
// ====================================================
const { NB, nbf } = M;
const SIM_ID = 475, CLE = 'sti2-niveau-p1';
declarerDefis(SIM_ID, [['sources', 'Niveau de plusieurs sources identiques'], ['audible', 'Audible ou non'], ['protection', 'Choisir une protection']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const F_L = <Formule><mi>L</mi><mo>=</mo><mn>10</mn><mo>×</mo><mi>log</mi><mo>(</mo><mfrac><mi>I</mi><msub><mi>I</mi><mn>0</mn></msub></mfrac><mo>)</mo></Formule>;
const F_I = <Formule><mi>I</mi><mo>=</mo><msub><mi>I</mi><mn>0</mn></msub><mo>×</mo><msup><mn>10</mn><mrow><mi>L</mi><mo>/</mo><mn>10</mn></mrow></msup></Formule>;
const sci = I => { const e = Math.floor(Math.log10(I) + 1e-9); return `${nbf(I / 10 ** e, 1)} × 10${String(e).replace('-', '⁻').replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c])}`; };
const borner = (v, a, b) => Math.min(b, Math.max(a, v));
const son = (id, nom, f, gain = 1) => ({ id, nom, gain, comps: [{ f, a: 1 }] });
const concert = (id, nom, bouchon = null, gain = 1) => { const m = M.morceau(bouchon); return { id, nom, comps: m.comps, gain: m.gain * gain }; };
const COUL_VERDICT = { audible: VERT, inaudible: '#475569', douloureux: ROUGE, inconnu: '#475569' };

export function SimulationNiveauSti2d() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviS, noterS] = useCompteurDefi(), [suiviA, noterA] = useCompteurDefi(), [suiviP, noterP] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [hypoOuv, setHypoOuv] = useState(false), [ouv, setOuv] = useState({ essayer: false, retenir: false, precis: false });
  const refL = useRef(null), etroit = useEtroit(refL, 600);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const t = useHorloge(enGuide, `guide${guide.etape}`, 0.9);
  const ETAPES = [
    { id: 'lire', titre: 'Au milieu du public',
      texte: <>Une technicienne règle la sonorisation d’un concert. Une enceinte joue. Au milieu du public, elle tient un <strong>sonomètre</strong> : l’appareil qui mesure le <strong>niveau sonore</strong> L, en <strong>décibels</strong> (dB). La mention dB(A) signale qu’il tient compte de la sensibilité de l’oreille.<Ecoute key="lire" sons={[concert('m', 'Écouter la musique')]}/></>,
      tache: { type: 'num', q: 'Niveau sonore L affiché', unite: 'dB', vrai: 100, tol: 0.006, cs: 3, affiche: v => nbf(v, 0),
        calcul: () => ['L’écran du sonomètre frémit autour de 100,0 dB(A).'],
        expl: 'L = 100 dB(A). La valeur frémit un peu : on retient la valeur autour de laquelle elle oscille.', indice: 'Lisez l’écran vert de l’appareil.' } },
    { id: 'echelle', titre: 'Pourquoi des décibels ?',
      texte: <>Le son transporte de l’énergie. L’<strong>intensité acoustique</strong> I est la puissance reçue par mètre carré, en W·m⁻². Comparez les deux graduations de l’échelle, entre le son le plus faible (0{NB}dB) et le seuil de douleur (environ 120{NB}dB).</>,
      tache: { type: 'qcm', q: 'De 0 dB à 120 dB, par combien l’intensité acoustique est-elle multipliée ?', ordreFixe: true, bonne: 2,
        options: ['Par 120, comme le nombre de décibels', 'Par 12 000, soit 100 pour chaque dB', 'Par 1 000 000 000 000, soit 10¹²'],
        expl: 'I passe de 10⁻¹² à 1 W·m⁻². L’échelle en décibels ramène cet énorme intervalle à des nombres de 0 à 120.',
        indice: 'Lisez l’intensité sous 0 dB, puis sous 120 dB.' } },
    { id: 'niveau', titre: 'De l’intensité au niveau',
      texte: <>Le niveau se calcule à partir de l’intensité, avec l’intensité de référence I<sub>0</sub> = 1,0 × 10⁻¹²{NB}W·m⁻² :{F_L}« log » est le <strong>logarithme décimal</strong> : log(10<sup>n</sup>) = n. Sur la calculatrice, c’est la touche «{NB}log{NB}» (pas «{NB}ln{NB}»). Au sonomètre, une enceinte correspond à I = 1,0 × 10⁻²{NB}W·m⁻².</>,
      tache: { type: 'num', q: 'Niveau sonore calculé à partir de I', unite: 'dB', vrai: 100, tol: 0.006, cs: 3, affiche: v => nbf(v, 0),
        calcul: () => ['frac(I|I₀) = frac(1,0 × 10⁻²|1,0 × 10⁻¹²) = 10¹⁰.', 'L = 10 × log(10¹⁰) = 10 × 10 = 100 dB.'],
        pieges: [[10, 'C’est log(I / I₀) : il reste à multiplier par 10.'], [-20, 'Vous avez pris le logarithme de I seul : divisez d’abord I par I₀.'], [230, 'C’est la touche « ln » : il faut la touche « log ».']],
        expl: 'L = 100 dB : on retrouve la mesure.', indice: 'Calculez d’abord I divisée par I₀, puis son logarithme, puis multipliez par 10.' } },
    { id: 'dix', titre: 'Dix fois plus d’intensité',
      retenirTitre: 'Intensité et niveau sonore', retenir: <><SvgCarteNiveau/>{F_L}<ul style={ULS}><li>I en W·m⁻², L en dB : deux grandeurs différentes. I<sub>0</sub> = 1,0 × 10⁻¹²{NB}W·m⁻².</li></ul></>,
      texte: <>On monte le volume : l’intensité au sonomètre devient <strong>10 fois plus grande</strong>. Le niveau était de 100{NB}dB.</>,
      tache: { type: 'qcm', q: 'Quel niveau affiche alors le sonomètre ?', ordreFixe: true, bonne: 0,
        options: ['110 dB : le niveau gagne 10 dB', '200 dB : le niveau est doublé', '1000 dB : il est multiplié par 10'],
        expl: 'I = 1,0 × 10⁻¹ W·m⁻², donc L = 10 × log(10¹¹) = 110 dB. Multiplier I par 10 ajoute 10 dB.',
        indice: 'Écrivez la nouvelle intensité avec une puissance de 10, puis appliquez la formule.' } },
    { id: 'prevoir', titre: 'Une deuxième enceinte',
      texte: <>On revient au premier réglage (100{NB}dB) et on allume une <strong>deuxième enceinte identique</strong>, qui envoie au sonomètre la même intensité que la première. Avant de calculer, prévoyez.</>,
      tache: { type: 'qcm', q: 'Que va faire le niveau sonore ?', ordreFixe: true, bonne: 1,
        options: ['Il va doubler et atteindre 200 dB', 'Il va augmenter de quelques décibels seulement', 'Il va rester à 100 dB, car les enceintes sont identiques'],
        expl: 'Ce sont les intensités qui s’ajoutent : I double. Doubler, c’est bien moins que multiplier par 10, donc le gain est inférieur à 10 dB.',
        indice: 'Qu’est-ce qui s’ajoute : les intensités ou les niveaux ? Comparez « × 2 » et « × 10 ».' } },
    { id: 'deux', titre: 'Calculer le niveau à deux',
      texte: <>Avec deux enceintes : I = 2 × 1,0 × 10⁻² = 2,0 × 10⁻²{NB}W·m⁻². On rappelle I<sub>0</sub> = 1,0 × 10⁻¹²{NB}W·m⁻².{F_L}<Ecoute key="deux" sons={[concert('un', 'Écouter une enceinte', null, 0.707), concert('deux', 'Écouter deux enceintes')]}/></>,
      tache: { type: 'num', q: 'Niveau sonore L avec deux enceintes', unite: 'dB', vrai: 103, tol: 0.004, cs: 3, affiche: v => nbf(v, 0),
        calcul: () => ['frac(I|I₀) = frac(2,0 × 10⁻²|1,0 × 10⁻¹²) = 2,0 × 10¹⁰.', 'L = 10 × log(2,0 × 10¹⁰) ≈ 103 dB.'],
        pieges: [[200, 'On n’ajoute jamais des niveaux : ce sont les intensités qui s’ajoutent.'], [100, 'C’est le niveau avec une seule enceinte : l’intensité a doublé.'], [106, 'Cela correspond à quatre enceintes.']],
        expl: 'L = 103 dB : une deuxième enceinte identique ajoute 3 dB, pas 100 dB.', indice: 'Même calcul qu’avec une enceinte, avec la nouvelle intensité.' } },
    { id: 'limite', titre: 'La limite légale',
      retenirTitre: 'Plusieurs sources', retenir: <><SvgCarteSources/><ul style={ULS}><li>Les intensités s’ajoutent, jamais les niveaux.</li></ul></>,
      texte: <>Dans un concert, le niveau moyen sur 15 minutes ne doit pas dépasser <strong>102{NB}dB(A)</strong>. La technicienne veut savoir à quelle intensité cela correspond. On inverse la formule :{F_I}La puissance de 10 s’obtient avec la touche «{NB}10<sup>x</sup>{NB}». Rappel : I<sub>0</sub> = 1,0 × 10⁻¹²{NB}W·m⁻².</>,
      tache: { type: 'num', q: 'Intensité acoustique I à la limite (écrire par exemple 3,4e-2)', unite: 'W·m⁻²', vrai: M.intensite(102), tol: 0.03, cs: 2, affiche: sci,
        calcul: () => ['frac(L|10) = 10,2.', 'I = 1,0 × 10⁻¹² × 10^(10,2) ≈ 1,6 × 10⁻² W·m⁻².'],
        pieges: [[10 ** 10.2, 'Il manque la multiplication par I₀.'], [1e-2, 'C’est l’intensité d’une enceinte, à 100 dB.'], [2e-2, 'C’est l’intensité avec deux enceintes.'], [1.02e-10, 'Il faut calculer la puissance de 10 : 10 à la puissance 10,2.']],
        expl: 'I ≈ 1,6 × 10⁻² W·m⁻².', indice: 'Calculez L divisé par 10, puis 10 à cette puissance, puis multipliez par I₀.' } },
    { id: 'norme', titre: 'La norme est-elle respectée ?',
      texte: <>Bilan des mesures : une enceinte, 100{NB}dB(A) ; deux enceintes, 103{NB}dB(A) ; limite, 102{NB}dB(A) en moyenne sur 15 minutes. La musique dure tout le concert au même niveau.</>,
      tache: { type: 'qcm', q: 'Que doit conclure la technicienne ?', ordreFixe: true, bonne: 2,
        options: ['Les deux réglages respectent la limite, car 3 dB sont négligeables', 'Aucun réglage ne convient, car on dépasse toujours 80 dB', 'Une enceinte respecte la limite, deux la dépassent de 1 dB'],
        expl: '100 < 102 < 103. Deux enceintes envoient 2,0 × 10⁻² W·m⁻², plus que les 1,6 × 10⁻² autorisés.',
        indice: 'Placez 100 et 103 par rapport à 102.' } },
    { id: 'domaine', titre: 'Ce que l’oreille entend',
      retenirTitre: 'Les repères à connaître', retenir: <><SvgCarteLimite/><ul style={ULS}><li>Concert : 102{NB}dB(A) au plus sur 15 minutes (94 pour les enfants jusqu’à 6 ans).</li></ul></>,
      texte: <>Voici le <strong>diagramme de l’oreille</strong> : en abscisse la fréquence, en ordonnée le niveau sonore. La courbe verte est le <strong>seuil d’audibilité</strong> : en dessous, on n’entend rien.</>,
      tache: { type: 'qcm', q: 'Quelles fréquences une oreille humaine jeune et saine peut-elle entendre ?', ordreFixe: true, bonne: 1,
        options: ['De 0 Hz à 120 Hz environ', 'De 20 Hz à 20 000 Hz environ', 'Toutes, si le son est assez fort'],
        expl: 'En dessous de 20 Hz : infrasons. Au-delà de 20 000 Hz : ultrasons. La limite haute baisse avec l’âge.',
        indice: 'Regardez les deux traits violets.' } },
    { id: 'seuil', titre: 'Lire le seuil d’audibilité',
      texte: <>Le seuil n’est pas le même à toutes les fréquences. Lisez sa valeur pour un son grave de <strong>63{NB}Hz</strong>. Sur l’axe vertical, un carreau vaut 5{NB}dB.</>,
      tache: { type: 'num', q: 'Seuil d’audibilité à 63 Hz', unite: 'dB', vrai: 37.5, tol: 0.08, cs: 2, affiche: v => nbf(v, 1),
        calcul: () => ['On monte depuis 63 Hz jusqu’à la courbe verte, puis on lit sur l’axe vertical : environ 37 dB.'],
        pieges: [[63, 'C’est la fréquence : on cherche un niveau, en décibels.'], [60, 'C’est le seuil à 31,5 Hz.'], [22, 'C’est le seuil à 125 Hz.']],
        expl: 'Le seuil vaut environ 37 dB à 63 Hz, contre environ 2 dB à 1000 Hz.', indice: 'Partez de 63 sur l’axe des fréquences.' } },
    { id: 'vingt', titre: 'Deux sons de 20 dB',
      texte: <>Deux haut-parleurs émettent chacun un son de <strong>20{NB}dB</strong> : l’un à 63{NB}Hz, l’autre à 1000{NB}Hz. Le seuil à 63{NB}Hz vaut environ 37{NB}dB.</>,
      tache: { type: 'qcm', q: 'Lesquels entend-on ?', ordreFixe: true, bonne: 2,
        options: ['Les deux, car ils ont le même niveau', 'Seulement le son de 63 Hz, plus grave', 'Seulement le son de 1000 Hz'],
        expl: 'À 1000 Hz, 20 dB est au-dessus du seuil. À 63 Hz, il est au-dessous. L’oreille est peu sensible aux graves.',
        indice: 'Placez les deux points sur le diagramme : au-dessus ou au-dessous de la courbe ?' } },
    { id: 'douleur', titre: 'Le seuil de douleur',
      retenirTitre: 'Ce que l’oreille entend', retenir: <><SvgCarteOreille/><ul style={ULS}><li>Le seuil d’audibilité dépend de la fréquence ; la douleur vient vers 120{NB}dB.</li></ul></>,
      texte: <>Vers <strong>120{NB}dB</strong>, le son fait mal. Le concert est à 100{NB}dB(A). Pour l’oreille, le risque commence à <strong>80{NB}dB(A)</strong> sur 8 heures.</>,
      tache: { type: 'qcm', q: 'Le concert ne fait pas mal. Est-il sans danger ?', ordreFixe: true, bonne: 0,
        options: ['Non : une perte d’audition peut s’installer, et elle est définitive', 'Oui : le risque ne commence qu’au seuil de douleur, à 120 dB', 'Oui : l’oreille répare toujours ses cellules pendant la nuit'],
        expl: 'La douleur arrive bien après le danger. Une perte d’audition due au bruit est définitive : la technicienne doit se protéger.',
        indice: 'Comparez 100 dB(A) au niveau où le risque commence.' } },
    { id: 'courbe', titre: 'La fiche d’un bouchon',
      texte: <>La technicienne lit la fiche d’un <strong>bouchon en mousse</strong>. La courbe donne l’<strong>atténuation</strong> : le nombre de décibels retirés, à chaque fréquence.</>,
      tache: { type: 'num', q: 'Atténuation à 4000 Hz', unite: 'dB', vrai: 38, tol: 0.03, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['Au-dessus de 4000 Hz, le point est à 38 dB.'],
        pieges: [[28, 'C’est l’atténuation à 2000 Hz.'], [34, 'C’est l’atténuation à 8000 Hz.'], [29, 'C’est le SNR, un indice global, pas la valeur à 4000 Hz.']],
        expl: 'À 4000 Hz, le bouchon retire 38 dB, contre 21 dB à 125 Hz : il étouffe surtout les aigus.', indice: 'Partez de 4000 Hz, montez au point, lisez à gauche.' } },
    { id: 'sous', titre: 'Sous le bouchon',
      texte: <>Pour résumer un bouchon par un seul nombre, on utilise le <strong>SNR</strong>. On estime le niveau à l’oreille en retranchant le SNR au niveau de la salle. Mousse : SNR = 29{NB}dB. Salle : 102{NB}dB(A).<Ecoute key="sous" sons={[concert('rien', 'Sans bouchon'), concert('mousse', 'Avec mousse', 'mousse'), concert('filtre', 'Avec filtre', 'filtre')]}/></>,
      tache: { type: 'num', q: 'Niveau estimé à l’oreille avec la mousse', unite: 'dB', vrai: 73, tol: 0.006, cs: 2, affiche: v => nbf(v, 0),
        calcul: () => ['102 − 29 = 73 dB(A), avec un bouchon bien posé.'],
        pieges: [[131, 'Un bouchon diminue le niveau : on retranche.'], [83, 'C’est le résultat avec le filtre pour musiciens (SNR 19 dB).'], [64, 'Vous avez retranché l’atténuation à 4000 Hz : utilisez le SNR.']],
        expl: '73 dB(A), sous les 80 dB(A). C’est une estimation : elle suppose un bouchon bien enfoncé.', indice: 'Retranchez le SNR au niveau de la salle.' } },
    { id: 'bilan', titre: 'Choisir sa protection',
      retenirTitre: 'Sous un bouchon', retenir: <><SvgCarteBouchon/><ul style={ULS}><li>Estimation, pour un bouchon bien posé. Perte d’audition : définitive.</li></ul></>,
      texte: <>À 102{NB}dB(A), on estime 73{NB}dB(A) sous la mousse et 83{NB}dB(A) sous le filtre pour musiciens. Comparez les deux courbes : la technicienne doit rester <strong>sous 80{NB}dB(A)</strong>, et un musicien voudrait garder un son équilibré.</>,
      tache: { type: 'qcm', q: 'Que peut-on dire ?', ordreFixe: true, bonne: 1,
        options: ['Le filtre suffit pour elle et étouffe davantage les aigus', 'La mousse suffit pour elle, mais elle rend la musique plus sourde', 'Aucun ne convient, car les deux laissent passer du son'],
        expl: 'Seule la mousse passe sous 80 dB(A). Son atténuation varie de 17 dB entre 125 et 4000 Hz (11 dB pour le filtre) : les aigus sont plus étouffés, la musique paraît plus sourde.',
        indice: 'Comparez 73 et 83 à 80, puis l’écart entre les graves et les aigus sur chaque courbe.' } },
  ];
  const idx = Math.min(guide.etape, ETAPES.length - 1), idE = ETAPES[idx].id;
  const reussie = !!(guide.reussies && guide.reussies[idx]);

  const sceneGuide = () => {
    const pile = (...l) => <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8 }}>{l}</div>;
    const salle = (n, L, o = {}) => <div key="s"><SceneSalle n={n} L={L} t={t} etroit={etroit} {...o}/></div>;
    const ech = marques => <div key="e"><Echelle marques={marques} etroit={etroit}/></div>;
    const une = { L: 100, nom: '1 enceinte : 100 dB', couleur: BLEU }, deux = { L: 103, nom: '2 : 103 dB', couleur: ORANGE }, lim = { L: 102, nom: 'limite 102 dB(A)', couleur: ROUGE };
    if (idE === 'lire') return salle(1, 100);
    if (idE === 'echelle') return pile(!etroit && salle(1, 100), ech([{ L: 0, nom: 'seuil : 0 dB' }, { L: 120, nom: 'douleur : 120 dB', couleur: ROUGE }]));
    if (idE === 'niveau') return pile(!etroit && salle(1, 100), ech(reussie ? [une] : []));
    if (idE === 'dix') return pile(salle(1, reussie ? 110 : 100), !etroit && ech([{ ...une, nom: 'avant : 100 dB' }, ...(reussie ? [{ L: 110, nom: 'I × 10 : 110 dB', couleur: ORANGE }] : [])]));
    if (idE === 'prevoir') return salle(2, reussie ? 103 : null);
    if (idE === 'deux') return pile(salle(2, reussie ? 103 : null), !etroit && ech([une, ...(reussie ? [deux] : [])]));
    if (idE === 'limite') return pile(!etroit && salle(2, 103), ech([lim]));
    if (idE === 'norme') return pile(salle(reussie ? 1 : 2, reussie ? 100 : 103), !etroit && ech([{ ...une, nom: '100' }, { ...lim, nom: 'limite 102' }, { ...deux, nom: '103' }]));
    const oreille = o => <div key="o"><Oreille etroit={etroit} {...o}/></div>;
    if (idE === 'domaine') return oreille({ douleur: false });
    if (idE === 'seuil') return oreille({ douleur: false, bornes: false, lecture: reussie ? { f: 63, L: 37.5 } : null });
    if (idE === 'vingt') return oreille({ douleur: false, bornes: false, points: reussie ? [{ f: 63, L: 20, nom: '63 Hz', couleur: '#475569' }, { f: 1000, L: 20, nom: '1000 Hz', couleur: ORANGE }] : [] });
    if (idE === 'douleur') return oreille({ bornes: false, points: [{ f: 1000, L: 100, nom: 'concert : 100 dB', couleur: VIOLET }] });
    if (idE === 'courbe') return <div><Fiche voir={['mousse']} etroit={etroit} lecture={reussie ? { id: 'mousse', f: 4000 } : null}/></div>;
    if (idE === 'sous') return pile(!etroit && salle(1, 102, { bouchon: 'mousse' }), <div key="f"><Fiche voir={['mousse']} etroit={etroit}/></div>);
    return <div><Fiche etroit={etroit}/></div>;
  };

  // ════════════════ EXPLORATION ════════════════
  const [vue, setVue] = useState('salle'), [n, setN] = useState(1), [puis, setPuis] = useState(100), [prot, setProt] = useState('aucune');
  const [pt, setPt] = useState({ f: 250, L: 40 }), [touchee, setTouchee] = useState(false);
  const refO = useRef(null), prise = useRef(false), saisie = useRef(false);
  const tx = useHorloge(enExplore, 'explore', 0.9);
  const I = n * puis / 100 * M.I1, L = M.niveau(I), bouchon = prot === 'aucune' ? null : prot, Lo = M.sousBouchon(L, bouchon);
  const regler = (f, niv) => { setTouchee(true); setPt({ f: Math.round(borner(f, 20, 20000)), L: Math.round(borner(niv, -10, 130)) }); };
  const poignee = ({ X, Y, y0, y1 }) => (
    <g className="fo-poignee xa-poignee" role="slider" tabIndex={0} data-point aria-label="Son à placer : flèches gauche et droite pour la fréquence, haut et bas pour le niveau" aria-valuemin={20} aria-valuemax={20000} aria-valuenow={pt.f} aria-valuetext={`${pt.f} hertz, ${pt.L} décibels`}
      onPointerDown={ev => { ev.preventDefault(); refO.current.setPointerCapture?.(ev.pointerId); saisie.current = true; prise.current = { y0, y1 }; }}
      onKeyDown={ev => { const k = ev.key; if (!k.startsWith('Arrow')) return; ev.preventDefault(); regler(pt.f * (k === 'ArrowRight' ? 1.12 : k === 'ArrowLeft' ? 1 / 1.12 : 1), pt.L + (k === 'ArrowUp' ? 2 : k === 'ArrowDown' ? -2 : 0)); }}>
      {!touchee && <circle cx={X(pt.f)} cy={Y(pt.L)} r="18" fill="#fb7185" className="fo-pulse" opacity="0.6"/>}
      <circle cx={X(pt.f)} cy={Y(pt.L)} r="22" fill="transparent"/><circle className="fo-anneau" cx={X(pt.f)} cy={Y(pt.L)} r="11" fill="#fff" stroke={ORANGE} strokeWidth="4"/><circle cx={X(pt.f)} cy={Y(pt.L)} r="3.5" fill={ORANGE}/>
    </g>);
  const gestes = {
    onPointerMove: ev => { if (!prise.current || !refO.current) return; const p = coordSvg(refO.current, ev), { y0, y1 } = prise.current; regler(oreilleF(p.X), (y1 - p.Y) / (y1 - y0) * 150 - 10); },
    onPointerUp: () => { prise.current = false; }, onPointerCancel: () => { prise.current = false; },
    onClick: ev => { if (saisie.current) ev.stopPropagation(); saisie.current = false; },   // sinon, sur téléphone, lâcher la poignée ouvre le plein écran
  };
  const vd = M.verdict(pt.f, pt.L), s = M.seuil(pt.f);
  const menu = (nom, v, agir, options) => <label style={{ ...lbl, fontWeight: 700 }}>{nom}<select value={v} onChange={ev => agir(ev.target.value)} style={{ ...champ, display: 'block', width: '100%', marginTop: 3 }}>{options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>;
  const curseur = (nom, v, min, max, pas, agir, texte) => <label style={{ ...lbl, fontWeight: 700 }}>{nom} : {texte}<input type="range" aria-label={nom} min={min} max={max} step={pas} value={v} onChange={ev => { setTouchee(true); agir(+ev.target.value); }} style={{ width: '100%', minHeight: 34 }}/></label>;
  const exploration = (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}><Seg label="Ce que l’on explore" valeur={vue} onChange={setVue} options={[['salle', 'La salle'], ['oreille', 'L’oreille'], ['bouchons', 'Les bouchons']]}/></div>
      <div className="nv-ex">
        <div className="nv-col">
          {vue === 'salle' && <><div><SceneSalle n={n} L={L} t={tx} etroit={etroit} bouchon={bouchon} maxWidth={620}/></div>
            <div><Echelle etroit={etroit} maxWidth={620} marques={[{ L: M.LIMITE, nom: 'limite 102', couleur: ROUGE }, { L, nom: `salle : ${nbf(L, 0)}`, couleur: BLEU }, ...(bouchon ? [{ L: Lo, nom: `oreille : ${nbf(Lo, 0)}`, couleur: VERT }] : [])]}/></div></>}
          {vue === 'oreille' && <><div style={{ fontSize: 14, fontWeight: 700, color: ORANGE, textAlign: 'center' }}>Faites glisser le point : il représente un son.</div>
            <div><Oreille svgRef={refO} gestes={gestes} calque={poignee} etroit={etroit} maxWidth={620}/></div></>}
          {vue === 'bouchons' && <div><Fiche etroit={etroit} maxWidth={620}/></div>}
        </div>
        <div className="nv-col">
          {vue === 'salle' && <>
            <Ecoute key="salle" sons={[concert('m', bouchon ? 'Écouter sous le bouchon' : 'Écouter la salle', bouchon, borner(10 ** ((L - 106) / 20), 0.1, 1))]}/>
            <div style={{ ...styleBoite, display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <button type="button" data-moins onClick={() => setN(v => Math.max(1, v - 1))} disabled={n <= 1} style={{ ...stylePetitBouton(false, BLEU), minHeight: 44 }}>− enceinte</button>
                <button type="button" data-plus onClick={() => setN(v => Math.min(16, v + 1))} disabled={n >= 16} style={{ ...stylePetitBouton(false, BLEU), minHeight: 44 }}>+ enceinte</button>
                <span style={{ ...lbl, fontWeight: 700 }}>{n} enceinte{n > 1 ? 's' : ''}</span>
              </div>
              {curseur('Puissance de chaque enceinte', puis, 10, 300, 10, setPuis, `${puis}${NB}% du réglage de départ`)}
              {menu('Protection de la technicienne', prot, setProt, M.PROTECTIONS)}
            </div>
            <div style={styleBoite} role="status">
              <LigneMesure nom="Intensité acoustique I" valeur={`${sci(I)}${NB}W·m⁻²`}/>
              <LigneMesure nom="Niveau sonore dans la salle" valeur={`${nbf(L, 1)}${NB}dB(A)`} couleur={L > M.LIMITE ? ROUGE : VERT}/>
              {bouchon && <LigneMesure nom="Niveau estimé à l’oreille" valeur={`${nbf(Lo, 1)}${NB}dB(A)`} couleur={Lo >= M.RISQUE ? ROUGE : VERT}/>}
              <div style={{ fontSize: 14, color: KIT.txt, marginTop: 6, lineHeight: 1.5 }}>{L > M.LIMITE ? 'Au-dessus de la limite de 102 dB(A), si cela dure 15 minutes.' : 'La limite de 102 dB(A) est respectée.'} {Lo >= M.RISQUE ? 'Son oreille est exposée : risque pour l’audition.' : 'Son oreille est sous 80 dB(A).'} Plus loin des enceintes, le niveau baisse.</div>
            </div></>}
          {vue === 'oreille' && <>
            <Ecoute key="oreille" sons={[son('f', `Écouter ${pt.f} Hz`, pt.f, borner(10 ** ((pt.L - 100) / 40), 0.03, 1))]}/>
            <div style={styleBoite} role="status">
              <LigneMesure nom="Fréquence" valeur={`${pt.f}${NB}Hz`}/>
              <LigneMesure nom="Niveau sonore" valeur={`${pt.L}${NB}dB`}/>
              <LigneMesure nom="Seuil d’audibilité ici" valeur={s === null ? 'non tabulé' : `${nbf(s, 0)}${NB}dB`}/>
              <LigneMesure nom="Ce son est" valeur={vd === 'inconnu' ? 'hors des mesures' : vd} couleur={COUL_VERDICT[vd]}/>
              {s === null && vd === 'inconnu' && <div style={{ fontSize: 14, color: KIT.txt, marginTop: 6 }}>Le tableau de la norme s’arrête à 31,5 Hz et à 12 500 Hz.</div>}
            </div>
            {bloc('precis', 'Réglage précis du son', <div style={{ display: 'grid', gap: 6 }}>
              {curseur('Fréquence', Math.round(100 * Math.log(pt.f / 20) / Math.log(1000)), 0, 100, 1, v => regler(20 * 1000 ** (v / 100), pt.L), `${pt.f}${NB}Hz`)}
              {curseur('Niveau', pt.L, -10, 130, 1, v => regler(pt.f, v), `${pt.L}${NB}dB`)}
            </div>)}</>}
          {vue === 'bouchons' && <>
            <Ecoute key="bouchons" sons={[concert('rien', 'Sans bouchon'), concert('mousse', 'Avec mousse', 'mousse'), concert('filtre', 'Avec filtre', 'filtre')]}/>
            <div style={{ ...styleBoite, fontSize: 14, color: KIT.txt, lineHeight: 1.55 }}>La mousse retire plus de décibels. Le filtre retire des quantités plus proches d’une fréquence à l’autre : le son reste plus équilibré. À l’écoute, la baisse de volume est réduite de moitié pour que l’on entende encore.</div></>}
        </div>
      </div>
    </div>);

  // ════════════════ DÉFIS ════════════════
  const [typeDefi, setTypeDefi] = useState('sources'), [defi, setDefi] = useState(null);
  const nouveauDefi = g => setDefi({ d: M.tirageDefi(g), rep: '', verifie: false });
  const choisirDefi = g => { setTypeDefi(g); nouveauDefi(g); };
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(typeDefi); };
  const d = defi && defi.d;
  const td = useHorloge(enDefi, d ? d.genre : '', 0.9);
  const noter = ok => ({ sources: noterS, audible: noterA, protection: noterP })[d.genre](ok);
  const CHOIX = d && d.genre === 'audible' ? [['audible', 'audible'], ['inaudible', 'inaudible'], ['douloureux', 'douloureux']] : d && d.genre === 'protection' ? M.PROTECTIONS : null;
  const diagChoix = () => {
    if (d.genre === 'audible') return d.vrai === 'douloureux' ? 'Comparez ce niveau au seuil de douleur, vers 120 dB.' : 'Placez le point sur le diagramme : est-il au-dessus ou au-dessous de la courbe verte ?';
    const Lr = M.sousBouchon(d.L, defi.rep === 'aucune' ? null : defi.rep);
    return Lr >= 80 ? `Avec ce choix, on reste à ${nbf(Lr, 0)} dB(A) : ce n’est pas assez.` : 'Cela convient, mais une protection moins forte suffit déjà.';
  };
  const verifier = () => {
    if (CHOIX) { const ok = defi.rep === d.vrai; setDefi(o => ({ ...o, verifie: true, ok, msg: ok ? '✓ Juste.' : defi.rep ? diagChoix() : 'Choisissez d’abord une réponse.' })); if (defi.rep) noter(ok); return; }
    const tol = 0.004, v = lireNombre(defi.rep), ok = accepte(v, defi.rep, d.vrai, tol);
    const msg = ok ? `✓ Juste : ${nbf(d.vrai, 0)} dB.` : diagnostiquer(defi.rep, d.vrai, { pieges: [[d.L * d.n, 'On n’ajoute pas les niveaux : ce sont les intensités qui s’ajoutent.'], [d.L, 'C’est le niveau d’une seule source.'], [d.L + 3 * d.n, 'Le gain n’est pas de 3 dB par source : il vaut 10 log n.']], tol });
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noter(ok);
  };
  const TITRES = { sources: 'Plusieurs sources', audible: 'Audible ou non', protection: 'Protection' };
  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {Object.entries(TITRES).map(([g, l]) => <button key={g} type="button" onClick={() => choisirDefi(g)} aria-pressed={typeDefi === g} style={stylePetitBouton(typeDefi === g, BLEU)}>{l}</button>)}
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : {TITRES[d.genre].toLowerCase()}</div>
    <div style={{ ...lbl, marginBottom: 8 }}>
      {d.genre === 'sources' && <>Une source seule donne <strong>{d.L}{NB}dB</strong>. Quel niveau donnent <strong>{d.n} sources identiques</strong> à la fois ? Arrondir au décibel.</>}
      {d.genre === 'audible' && <>Un son de fréquence <strong>{nbf(d.f, d.f % 1 ? 1 : 0)}{NB}Hz</strong> a un niveau de <strong>{d.L}{NB}dB</strong>. Pour une oreille jeune et saine, il est…</>}
      {d.genre === 'protection' && <>Le niveau sonore vaut <strong>{d.L}{NB}dB(A)</strong> pendant toute une journée de travail. Quelle est la protection <strong>la moins forte</strong> qui permet de passer sous 80{NB}dB(A) ?</>}
    </div>
    {CHOIX ? <div role="group" aria-label="Votre réponse" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{CHOIX.map(([k, l]) => <button key={k} type="button" data-choix={k} aria-pressed={defi.rep === k} onClick={() => setDefi(o => ({ ...o, rep: k, verifie: false }))} style={{ ...stylePetitBouton(defi.rep === k, BLEU), minHeight: 44, fontSize: 14.5 }}>{l}</button>)}</div>
      : <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Réponse : <input inputMode="decimal" value={defi.rep} onChange={ev => setDefi(o => ({ ...o, rep: ev.target.value, verifie: false }))} style={{ ...champ, width: 120 }} onKeyDown={ev => { if (ev.key === 'Enter') verifier(); }}/>{NB}dB</label>}
    <IndiceDefi key={JSON.stringify(d)} cache={defi.verifie && defi.ok}>{d.genre === 'sources' ? <>L’intensité est multipliée par n : le niveau augmente de 10 × log n. La touche « log » est celle du logarithme décimal.</>
      : d.genre === 'audible' ? <>Au-dessous de la courbe verte : inaudible. Vers 120 dB et au-delà : douloureux.</> : <>Niveau à l’oreille = niveau de la salle − SNR.</>}</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button type="button" onClick={verifier} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button type="button" onClick={() => nouveauDefi(d.genre)} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && !!defi.rep} key={defi.msg}>
      {d.genre === 'sources' && <div>L = {d.L} + 10 × log {d.n} = <strong>{nbf(d.vrai, 1)}{NB}dB</strong>.</div>}
      {d.genre === 'audible' && <div>La réponse est <strong>{d.vrai}</strong>. {d.vrai === 'douloureux' ? 'Le niveau dépasse 120 dB.' : `À ${nbf(d.f, d.f % 1 ? 1 : 0)} Hz, le seuil vaut environ ${nbf(M.seuil(d.f), 0)} dB.`}</div>}
      {d.genre === 'protection' && <div>Sans protection : {d.L}{NB}dB(A). Filtre : {d.L - 19}{NB}dB(A). Mousse : {d.L - 29}{NB}dB(A). Réponse : <strong>{M.PROTECTIONS.find(p => p[0] === d.vrai)[1]}</strong>.</div>}
    </VoirCorrection>
  </div>);
  const sceneDefi = () => {
    if (!d) return null;
    if (d.genre === 'sources') return <SceneSalle n={d.n} L={null} t={td} etroit={etroit} legende={false}/>;
    if (d.genre === 'audible') return <Oreille etroit={etroit} bornes={false}/>;
    return <Fiche etroit={etroit}/>;
  };

  // ════════════════ PANNEAUX ════════════════
  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Situation inventée</strong> : les intensités au point de mesure sont des ordres de grandeur réalistes. Les murs, le public et la distance ne sont pas calculés.</li>
      <li><strong>Enceintes</strong> identiques, jouant des sons sans lien précis entre eux : les intensités s’ajoutent.</li>
      <li><strong>0{NB}dB</strong> n’est pas l’absence de son : c’est le niveau de l’intensité de référence I<sub>0</sub>. Le seuil mesuré à 1000{NB}Hz est de 2,4{NB}dB.</li>
      <li><strong>Seuil d’audibilité</strong> : moyenne d’oreilles de 18 à 25 ans (norme ISO 226:2003). Entre deux points, la courbe est interpolée. Le seuil de douleur, vers 120{NB}dB, est tracé droit pour simplifier.</li>
      <li><strong>Limites</strong> : concerts, 102{NB}dB(A) et 118{NB}dB(C) sur 15 minutes (94 et 104 pour les enfants jusqu’à 6 ans révolus), décret du 7 août 2017. Travail : 80{NB}dB(A) sur 8{NB}h, début du risque ; 85{NB}dB(A), l’employeur doit veiller au port des protections (INRS).</li>
      <li><strong>Bouchons</strong> : protection estimée des fiches techniques 3M E-A-R Classic (mousse) et Alpine MusicSafe Pro, filtre argent. Retrancher le SNR donne une estimation, pour un bouchon bien posé.</li>
      <li><strong>Écoute</strong> : le volume de votre appareil n’est pas étalonné. Ce que vous entendez n’a pas la valeur en décibels affichée.</li>
    </ul>);
  const panneauHypo = <Section titre="Hypothèses et modèle" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section>;
  function bloc(cle, titre, contenu) { return <Section key={cle} titre={titre} ouvert={ouv[cle]} onBascule={() => setOuv(o => ({ ...o, [cle]: !o[cle] }))}>{contenu}</Section>; }
  const finParcours = (
    <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => changerMode('explore')} style={styleBouton(true, VERT)}><Pic n="search"/>Exploration libre</button>
      <button type="button" onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button>
    </span>);

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleForces/>
      <style>{`
        .nv-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .nv-l1 { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); } }
        .nv-ex { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); align-items: start; }
        @media (min-width: 1000px) { .nv-ex { grid-template-columns: minmax(0, 1.2fr) minmax(300px, 1fr); } }
        .nv-col { display: grid; gap: 8px; align-content: start; grid-template-columns: minmax(0, 1fr); }
        .nv-ex > *, .nv-l1 > * { min-width: 0; }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Niveau sonore : décibels, oreille et protection auditive</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Réglez la sonorisation d’un concert et protégez les oreilles.</div>
      {!enExplore && <div className="nv-l1">
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/></div>
          : defi ? <div style={styleBoite}>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.${d.genre}`} etat={{ sources: suiviS, audible: suiviA, protection: suiviP }[d.genre]}/></div> : <div/>}
        <div style={enDefi && etroit ? { order: -1 } : undefined}>
          {enGuide && sceneGuide()}
          {enDefi && <div>{sceneDefi()}</div>}
          {enDefi && !etroit && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
        {enDefi && etroit && panneauHypo}
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 1100, margin: '10px auto 0', display: 'grid', gap: 8 }}>
          {bloc('essayer', 'À essayer (questions pour explorer)', <ul style={{ ...ULS, fontSize: 14, color: KIT.txt }}>
            <li>Combien d’enceintes faut-il pour gagner 10{NB}dB ?</li>
            <li>Avec deux enceintes, quelle puissance respecte la limite ?</li>
            <li>Sur le diagramme, un son de 30{NB}dB est-il audible à toutes les fréquences ?</li>
            <li>Écoutez la musique avec la mousse, puis avec le filtre : qu’est-ce qui change ?</li>
          </ul>)}
          {bloc('retenir', 'À retenir (idées clés)', <div style={{ fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>{F_L}{F_I}<ul style={ULS}><li>Les intensités s’ajoutent, jamais les niveaux : deux sources identiques, + 3{NB}dB.</li><li>Audition : de 20{NB}Hz à 20 000{NB}Hz, seuil variable avec la fréquence.</li><li>Sous un bouchon : niveau de la salle − SNR.</li></ul></div>)}
          {panneauHypo}
        </div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
