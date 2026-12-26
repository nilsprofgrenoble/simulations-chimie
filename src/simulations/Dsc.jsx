import { useState, useRef, useEffect } from "react";
import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, lireNombre, VoirCorrection } from "../commun";
import { Pic } from "../Pictos";
import { useEtroit } from "./exploAnim";
import { reduitMouvement, usePhase } from "./hookHorloge";
import * as M from "./dscModele";
import { PariDessine } from "../PariDessine";
import { analyserPariDsc } from "../pariModele";
import { SvgThermogramme, SvgChaines, SvgBarreau, SvgAppareil } from "./DscScenes";
import { SvgRetenirPrincipe, SvgRetenirSaut, SvgRetenirTangentes, SvgRetenirPics, SvgRetenirAmorphe, SvgRetenirPlastifiant } from "./DscSchemas";

// ====================================================
// SIM 437 — « Thermogramme DSC : transition vitreuse, cristallisation et fusion » (BTS Métiers de la chimie, Synthèse, chapitre « Les polymères »).
//  Référentiel BTS MC, S6 Synthèse, « Les polymères » (texte exact) : notions « Classification des polymères : thermoplastiques amorphe, semi-cristallin,
//  thermodurcissables, élastomères » ; « Propriétés thermomécaniques : température de transition vitreuse, température de fusion » ;
//  capacités « Analyser un thermogramme (DSC) pour déterminer une température de transition vitreuse. » et « Relier les propriétés macroscopiques
//  d’un polymère à sa structure microscopique pour s’approprier et analyser un cahier des charges donné ».
//  Notions inspirées du cours de Mme Bonnet (lycée Argouges, autorisation donnée à Nils) : aucune figure, valeur ni question reprise.
//  Notations (ordre d'apparition) : φ (flux thermique différentiel, axe non gradué), T (température), Tg (transition vitreuse), Tc (cristallisation), Tf (fusion).
// ====================================================
const SIM_ID = 437, CLE = 'dsc-guide-v1';
// Pari dessiné : thermogramme du PET trempé de 0 à 300 °C, flux décalé de 3 pour tenir dans le cadre (axe non gradué).
const cPari = x => 3 + M.flux(M.polymere('pet-t'), Math.max(20, x));
const sansGrad = () => '';
const TXT_PARI = {
  saut: ['La transition vitreuse', { juste: 'La ligne de base monte d’une petite marche quand les chaînes deviennent mobiles.', aucun: 'comme pour tout polymère amorphe, la ligne de base monte d’une petite marche à Tg (vers 78 °C pour le PET).', pic: 'à Tg, la ligne de base fait seulement une petite marche, ce n’est pas un pic.' }],
  cristallisation: ['La cristallisation', { juste: 'Devenues mobiles, des chaînes s’organisent et libèrent de l’énergie : un pic à l’opposé de « endo ».', sens: 'les chaînes qui s’organisent libèrent de l’énergie : le pic va à l’opposé de « endo », vers le bas.', aucun: 'ce PET trempé peut encore cristalliser : vers 135 °C, un pic descend (il libère de l’énergie).' }],
  fusion: ['La fusion', { juste: 'Faire fondre les cristaux demande de l’énergie : un grand pic dans le sens « endo ».', sens: 'la fusion absorbe de l’énergie : le pic va dans le sens « endo », vers le haut.', aucun: 'à plus haute température (vers 250 °C), les cristaux fondent : un grand pic monte, puis la courbe redescend.' }],
};
const retoursPari = t => analyserPariDsc(t).map(c => ({ cle: c.cle, ok: c.ok, titre: TXT_PARI[c.cle][0], txt: TXT_PARI[c.cle][1][c.code] }));
declarerDefis(SIM_ID, [['tg', 'Lire la température de transition vitreuse'], ['evt', 'Reconnaître un événement du thermogramme']]);
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const lbl = { fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 };
const champ = { minHeight: 42, fontSize: 16, padding: '4px 8px', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, background: '#fff', color: KIT.txt };
const BLEU = '#0369a1', VIOLET = '#7c3aed';
const DUREE = 14;    // secondes d'animation pour toute la chauffe (temps accéléré)
const deg = T => `${String(Math.round(T)).replace('-', '−')}\u00a0°C`;

// Lecture de la chauffe : t de 0 à DUREE, T = Tmin + (Tmax − Tmin)·t/DUREE
function useChauffe() {
  const [t, setTs] = useState(0), [joue, setJoue] = useState(false), [vit, setVit] = useState(1), [pour, setPour] = useState(null), [vuPour, setVuPour] = useState(null);
  const tRef = useRef(0);
  const setT = v => { tRef.current = v; setTs(v); };
  useEffect(() => {
    if (!joue) return undefined;
    let id, prev = null;
    const pas = now => {
      const dt = prev == null ? 0 : Math.min(0.05, (now - prev) / 1000); prev = now;
      const y = Math.min(DUREE, tRef.current + dt * vit); tRef.current = y; setTs(y);
      if (y >= DUREE) { setJoue(false); setVuPour(pour); } else id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [joue, vit, pour]);
  // cle : l'étape (ou le polymère) pour laquelle la chauffe est lancée ; vuPour === cle quand elle a été regardée jusqu'au bout
  return { t, setT, joue, setJoue, vit, setVit, vuPour, setVuPour, fin: t >= DUREE - 1e-9, lancer: cle => { setPour(cle); if (tRef.current >= DUREE - 1e-9) setT(0); setJoue(true); } };
}

// Ce pari, décrit une seule fois : utilisé par le parcours et par le pari en direct (src/pariListe.js).
export const PARI = {  // eslint-disable-line react-refresh/only-export-components
  cle: CLE + '-pari',
  xMax: 300,
  yMax: 10,
  pasX: 50,
  pasY: 2,
  gradY: sansGrad,
  nomX: 'température T (°C)',
  nomY: 'flux φ (endo vers le haut)',
  unX: '°C',
  reference: cPari,
  retours: retoursPari,
  libelleLancer: 'Lancer la chauffe',
  nomReference: 'le thermogramme',
  plage: 'de 0 à 300 °C',
  lecture: x => `${Math.round(x)} °C`,
  conclusion: 'Les températures exactes se découvrent aux étapes suivantes, en chauffant ce PET.',
  indice: 'Pensez aux trois choses qui peuvent arriver : les chaînes deviennent mobiles, s’organisent en cristaux, puis les cristaux fondent. Laquelle absorbe de l’énergie, laquelle en libère ?',
};

export function SimulationDsc() {
  const [mode, setMode] = useState(() => modeOuverture(CLE));
  useSignalerMode(mode);
  const [suiviTg, noterTg] = useCompteurDefi(), [suiviEv, noterEv] = useCompteurDefi();
  const [guide, setGuide] = useEtatPersistant(CLE, VIDE);
  const [pari, setPari] = useEtatPersistant(CLE + '-pari', { t: null, revele: false, premier: null });
  const [hypoOuv, setHypoOuv] = useState(false);
  const [ouv, setOuv] = useState({ essayer: false, retenir: false });
  const refL = useRef(null), etroit = useEtroit(refL, 560);
  const enGuide = mode === 'guide', enDefi = mode === 'defi', enExplore = mode === 'explore';
  const C = useChauffe();
  const temps = usePhase(1 / (2 * Math.PI), !reduitMouvement() && (C.joue || enExplore || enGuide), 0);   // horloge (en secondes) de l'agitation des chaînes
  const [marq, setMarq] = useState(null);
  const [plastGuide, setPlastGuide] = useState(0);

  const idxBrut = Math.min(guide.etape, 14);
  // ---------- parcours guidé ----------
  const PS = M.polymere('ps'), PETT = M.polymere('pet-t'), PETL = M.polymere('pet-l');
  const vuEtape = id => C.vuPour === id;
  const bloqueVoir = id => (vuEtape(id) ? undefined : 'Lancez la chauffe (bouton « Lancer la chauffe » sous le thermogramme) et regardez-la jusqu’au bout.');
  const ETAPES = [
    { id: 'appareil', titre: 'Comment fonctionne une DSC ?',
      texte: <>Pour connaître le comportement d’un polymère quand on le chauffe, on utilise l’<strong>analyse calorimétrique différentielle</strong>, notée <strong>DSC</strong> (de l’anglais <em>differential scanning calorimetry</em>). Deux petits creusets sont chauffés dans le même four, à la même vitesse (ici 10{'\u00a0'}°C par minute) : l’un contient environ 10{'\u00a0'}mg de polymère, l’autre est vide (c’est la <strong>référence</strong>).</>,
      tache: { type: 'qcm', q: 'Que mesure l’appareil ?', ordreFixe: true, bonne: 2,
        options: ['La température de l’échantillon seulement, comme un thermomètre', 'La masse de l’échantillon pendant la chauffe, pour suivre ses pertes', 'La différence de flux thermique entre l’échantillon et la référence', 'L’énergie totale consommée par le four pendant toute la durée de l’analyse'],
        expl: 'Les deux creusets montent en température à la même vitesse. Quand le polymère absorbe ou libère de l’énergie, il faut lui fournir plus ou moins de chaleur que la référence : l’appareil enregistre cette différence de flux thermique en fonction de la température.',
        indice: 'Pourquoi a-t-on besoin d’un creuset vide à côté de l’échantillon ? On compare les deux.' } },
    { id: 'lire', titre: 'Lire un thermogramme',
      retenirTitre: 'Le principe de la DSC', retenir: <><SvgRetenirPrincipe/><ul style={ULS}><li>Échantillon et référence vide chauffés à la même vitesse.</li><li>Le thermogramme donne la différence de flux φ en fonction de la température.</li></ul></>,
      texte: <>Voici le <strong>thermogramme</strong> d’un polystyrène (PS) : la différence de flux thermique, notée <strong>φ</strong> (en milliwatts, mW), en fonction de la température T. L’axe des flux n’est pas gradué : seules les températures se lisent. Un phénomène <strong>endothermique</strong> absorbe de l’énergie : il faut alors chauffer davantage l’échantillon. Regardez la flèche rouge « endo » à gauche du graphique.</>,
      tache: { type: 'qcm', q: 'Sur ce thermogramme, dans quel sens la courbe part-elle pendant un phénomène endothermique ?', ordreFixe: true, bonne: 1,
        options: ['Vers le bas, car l’échantillon absorbe de la chaleur et refroidit', 'Vers le haut, dans le sens de la flèche « endo »', 'Elle ne bouge pas, seule la température change', 'Vers la droite, car la température augmente'],
        expl: 'La flèche « endo » indique le sens choisi par l’appareil pour les phénomènes endothermiques : ici vers le haut. Attention, certains appareils font l’inverse : il faut toujours lire cette indication.',
        indice: 'Cherchez la petite flèche rouge en haut à gauche du graphique.' } },
    { id: 'chauffe', titre: 'Chauffer un polymère amorphe',
      texte: <>Le PS est un polymère <strong>amorphe</strong> : ses chaînes sont emmêlées en pelotes, sans ordre. Lancez la chauffe : la courbe se trace pendant que les chaînes, vues de très près, et un barreau de PS réagissent à la température.</>,
      tache: { type: 'qcm', q: 'Vers 100 °C, la courbe fait un saut. Que se passe-t-il alors ?', ordreFixe: true, bonne: 3, bloque: bloqueVoir('chauffe'),
        options: ['Le PS fond : ses cristaux disparaissent et il devient un liquide visqueux', 'Les chaînes se cassent en morceaux plus courts, sous l’effet de la chaleur', 'Le PS se met à cristalliser, ses chaînes s’alignent en ordre', 'Les chaînes deviennent mobiles : le PS passe de vitreux à caoutchouteux'],
        expl: 'C’est la transition vitreuse, à la température notée T_g. En dessous, les segments de chaînes sont figés : le matériau est vitreux, rigide et cassant. Au-dessus, ils peuvent bouger : il devient caoutchouteux, souple. Ce n’est pas une fusion (le PS n’a pas de cristaux) : sur la courbe, c’est un saut de la ligne de base, pas un pic.',
        indice: 'Regardez les chaînes et le barreau juste avant et juste après le saut.' } },
    { id: 'tangentes', titre: 'Mesurer la température de transition vitreuse',
      retenirTitre: 'La transition vitreuse', retenir: <><SvgRetenirSaut/><ul style={ULS}><li>À T<sub>g</sub>, la ligne de base fait un saut : ce n’est pas un pic.</li><li>En dessous de T<sub>g</sub> : vitreux, rigide ; au-dessus : caoutchouteux, souple.</li></ul></>,
      texte: <>Le saut s’étale sur plusieurs degrés. Pour donner une seule valeur de T<sub>g</sub>, on prolonge la ligne de base <strong>avant</strong> et <strong>après</strong> le saut (tirets bleus), puis on trace la droite à <strong>mi-hauteur</strong> entre les deux (en orange). T<sub>g</sub> est la température où cette droite coupe la courbe. Faites glisser le repère violet pour lire cette température.</>,
      tache: { type: 'num', q: 'Quelle est la température de transition vitreuse T_g du PS, en °C ?', unite: '°C', vrai: 100, tol: 0.05, affiche: v => M.nbf(v, 0), carnet: 'T_g (PS)',
        calcul: ['La droite orange (mi-hauteur) coupe la courbe vers 100 °C : T_g ≈ 100 °C.', 'Lecture graphique : une valeur entre 95 et 105 °C est acceptée.'],
        pieges: [[91, 'Vous avez lu le début du saut : T_g se lit à mi-hauteur, là où la droite orange coupe la courbe.', 0.03], [109, 'Vous avez lu la fin du saut : T_g se lit à mi-hauteur, là où la droite orange coupe la courbe.', 0.03]],
        expl: 'La droite à mi-hauteur coupe la courbe vers 100 °C : T_g ≈ 100 °C pour ce PS.', indice: 'Placez le repère violet sur le point où la droite orange croise la courbe noire, puis lisez la température affichée en haut.' } },
    { id: 'pari', titre: 'Votre pari sur la courbe',
      retenirTitre: 'La méthode des tangentes', retenir: <><SvgRetenirTangentes/><ul style={ULS}><li>On prolonge la ligne de base avant et après le saut.</li><li>T<sub>g</sub> : là où la droite à mi-hauteur coupe la courbe.</li></ul></>,
      texte: <>Le <strong>PET</strong> (celui des bouteilles) peut former des zones <strong>cristallines</strong>, où les chaînes sont alignées. Cet échantillon a été <strong>trempé</strong> : refroidi très vite, ses chaînes n’ont pas eu le temps de s’organiser. Avant de le chauffer, <strong>dessinez le thermogramme que vous attendez</strong>, en partant de la ligne de base.</>,
      tache: { type: 'action', ok: !!pari.revele, consigne: pari.revele ? '✓ Votre pari est comparé au thermogramme.' : 'Tracez votre pari sur le graphique, puis lancez la chauffe.' } },
    { id: 'pet', titre: 'Chauffer un PET trempé',
      texte: <>Le <strong>PET</strong> (celui des bouteilles) peut former des zones <strong>cristallines</strong>, où les chaînes sont repliées et alignées. Cet échantillon a été <strong>trempé</strong> : refroidi très vite, ses chaînes n’ont pas eu le temps de s’organiser. Il est presque entièrement amorphe. Lancez la chauffe et regardez les chaînes vers 130{'\u00a0'}°C.</>,
      tache: { type: 'qcm', q: 'Vers 135 °C, la courbe forme un pic vers le bas (sens opposé à « endo »). Que se passe-t-il ?', ordreFixe: true, bonne: 0, bloque: bloqueVoir('pet'),
        options: ['Des chaînes mobiles s’alignent en cristaux et libèrent de l’énergie', 'Le PET fond : il absorbe de l’énergie pour devenir un liquide visqueux', 'Le PET passe sa transition vitreuse une deuxième fois, plus haut', 'Le PET se dégrade et ses chaînes se cassent sous la chaleur'],
        expl: 'Au-dessus de T_g, les chaînes du PET trempé deviennent mobiles et peuvent s’organiser : c’est la cristallisation (température notée T_c). Elle libère de l’énergie : c’est un phénomène exothermique, d’où le pic dans le sens opposé à « endo ».',
        indice: 'Un pic dans le sens opposé à « endo » est exothermique : le polymère libère de l’énergie. Que font les chaînes à ce moment ?' } },
    { id: 'fusion', titre: 'Le pic de fusion',
      texte: <>À plus haute température, vers 250{'\u00a0'}°C, la courbe forme un grand pic vers le haut, dans le sens « endo ». Le PS, lui, n’avait aucun pic.</>,
      tache: { type: 'qcm', q: 'Que traduit ce pic vers 250 °C ?', ordreFixe: true, bonne: 2,
        options: ['La transition vitreuse des zones amorphes du PET', 'Une deuxième cristallisation des chaînes, qui libère de l’énergie', 'La fusion des zones cristallines, qui absorbe de l’énergie', 'L’évaporation de l’eau contenue dans l’échantillon'],
        expl: 'À la température de fusion, notée T_f, les zones cristallines disparaissent : le PET devient un liquide visqueux. La fusion absorbe de l’énergie : c’est un pic endothermique. Un polymère amorphe comme le PS n’a pas de cristaux, donc pas de pic de fusion.',
        indice: 'Le pic va dans le sens « endo » : le polymère absorbe de l’énergie. Que deviennent les zones cristallines ?' } },
    { id: 'pettg', titre: 'La transition vitreuse du PET',
      retenirTitre: 'Cristallisation et fusion', retenir: <><SvgRetenirPics/><ul style={ULS}><li>Cristallisation (T<sub>c</sub>) : pic exothermique.</li><li>Fusion des zones cristallines (T<sub>f</sub>) : pic endothermique.</li></ul></>,
      texte: <>Le thermogramme du PET trempé montre aussi un saut, à plus basse température. Les tangentes et la droite à mi-hauteur sont tracées ; faites glisser le repère violet.</>,
      tache: { type: 'num', q: 'Quelle est la température de transition vitreuse T_g de ce PET, en °C ?', unite: '°C', vrai: 78, tol: 0.065, affiche: v => M.nbf(v, 0), carnet: 'T_g (PET)',
        calcul: ['La droite à mi-hauteur coupe la courbe vers 78 °C : T_g ≈ 78 °C.', 'Lecture graphique : une valeur entre 73 et 83 °C est acceptée.'],
        pieges: [[135, 'C’est la température de cristallisation T_c (pic) : T_g est le saut de la ligne de base, plus bas.', 0.04], [250, 'C’est la température de fusion T_f : T_g est le saut de la ligne de base, plus bas.', 0.03], [100, 'C’est la valeur du PS : lisez le thermogramme du PET.', 0.01]],
        expl: 'La droite à mi-hauteur coupe la courbe vers 78 °C : T_g ≈ 78 °C.', indice: 'Cherchez le saut de la ligne de base (pas un pic), puis placez le repère là où la droite orange coupe la courbe.' } },
    { id: 'semi', titre: 'Amorphe ou semi-cristallin ?',
      texte: <>Un autre échantillon de PET a été <strong>refroidi lentement</strong> : ses chaînes ont eu le temps de former beaucoup de zones cristallines. Il est <strong>semi-cristallin</strong> dès le départ. Comparez son thermogramme (en haut) à celui du PET trempé (en bas).</>,
      tache: { type: 'qcm', q: 'Pourquoi le saut de T_g est-il plus petit pour le PET refroidi lentement, et pourquoi n’a-t-il pas de pic de cristallisation ?', ordreFixe: true, bonne: 1,
        options: ['Parce qu’il est plus pur, avec moins d’additifs que l’autre échantillon', 'Il a déjà beaucoup de cristaux : moins de zones amorphes, et peu à cristalliser', 'Parce qu’il a été chauffé plus lentement que l’autre dans l’appareil de DSC', 'Parce que ses chaînes sont plus courtes et donc plus mobiles que celles de l’autre'],
        expl: 'La transition vitreuse ne concerne que les zones amorphes : moins il y en a, plus le saut est petit. Les zones cristallines sont déjà formées, donc il n’y a presque plus rien à cristalliser pendant la chauffe. Les deux échantillons fondent vers 250 °C.',
        indice: 'T_g concerne quelles zones du polymère ? Et la cristallisation, peut-elle se produire si les cristaux sont déjà là ?' } },
    { id: 'cahier', titre: 'Choisir un polymère pour un cahier des charges',
      retenirTitre: 'Amorphe ou semi-cristallin', retenir: <><SvgRetenirAmorphe/><ul style={ULS}><li>T<sub>g</sub> concerne les zones amorphes ; T<sub>f</sub>, les zones cristallines.</li><li>Un polymère amorphe n’a pas de pic de fusion.</li></ul></>,
      texte: <>Un boîtier en polymère amorphe doit rester <strong>rigide</strong> au contact d’une boisson à <strong>90{'\u00a0'}°C</strong>. On dispose de trois polymères amorphes dont on a mesuré T<sub>g</sub> par DSC : PS (T<sub>g</sub> ≈ 100{'\u00a0'}°C, mesurée à l’étape 4), PVC rigide (T<sub>g</sub> ≈ 76{'\u00a0'}°C), PVC plastifié (T<sub>g</sub> ≈ 32{'\u00a0'}°C).</>,
      tache: { type: 'qcm', q: 'Lequel peut convenir ?', ordreFixe: true, bonne: 0,
        options: ['Le PS, car sa T_g est au-dessus de 90 °C', 'Le PVC rigide, car il est dit « rigide » sur son étiquette', 'Le PVC plastifié, car il résiste mieux aux chocs que les autres', 'Aucun des trois : un polymère amorphe ramollit toujours'],
        expl: 'Un polymère amorphe reste rigide en dessous de sa T_g. À 90 °C, seul le PS (T_g ≈ 100 °C) est encore vitreux ; le PVC rigide y serait déjà caoutchouteux. La marge est faible (10 °C) : il faudrait d’autres essais (déformation sous charge, durée d’usage) pour conclure.',
        indice: 'Comparez la température d’usage, 90 °C, à la T_g de chaque polymère.' } },
    { id: 'plastifiant', titre: 'L’effet d’un plastifiant',
      texte: <>Un <strong>plastifiant</strong> est une petite molécule ajoutée au polymère, comme le DEHP (un phtalate) dans le PVC. Un tuyau d’arrosage en PVC doit rester <strong>souple à 20{'\u00a0'}°C</strong>. Choisissez la teneur en DEHP sous le thermogramme et lisez T<sub>g</sub> à chaque fois ; les chaînes et le barreau montrent l’état du PVC à la température du repère violet.</>,
      tache: { type: 'qcm', q: 'Quelle teneur minimale en DEHP, parmi ces choix, rend le PVC souple à 20 °C ?', ordreFixe: true, bonne: 2,
        options: ['10 %, car un peu de plastifiant suffit à assouplir le PVC', '18 %, car T_g descend alors vers la température ambiante', '30 %, car T_g passe sous 20 °C', '40 %, car il faut le plus de plastifiant possible'],
        expl: 'Le plastifiant s’insère entre les chaînes et les aide à glisser : T_g diminue quand on en ajoute. Il faut T_g sous 20 °C pour que le PVC soit caoutchouteux, donc souple, à 20 °C : c’est le cas à partir de 30 % (T_g ≈ 4 °C), pas à 18 % (T_g ≈ 32 °C). À 40 % il serait souple aussi, mais ce n’est pas le minimum.',
        indice: 'Pour chaque teneur, lisez T_g avec le repère : le PVC est souple à 20 °C si T_g est en dessous de 20 °C.' } },
    { id: 'bilan', titre: 'Le bilan',
      retenirTitre: 'Le plastifiant', retenir: <><SvgRetenirPlastifiant/><ul style={ULS}><li>Un plastifiant aide les chaînes à glisser : T<sub>g</sub> diminue.</li><li>Le polymère devient souple à plus basse température.</li></ul></>,
      texte: <>Vous savez lire un thermogramme de DSC : le sens « endo », la transition vitreuse (un saut, T<sub>g</sub> à mi-hauteur entre les tangentes), la cristallisation (pic exothermique) et la fusion (pic endothermique). Vous savez relier ces températures à l’état du matériau et à un cahier des charges. En exploration, comparez d’autres polymères (PMMA, PP, PA 6,6) et changez le sens d’affichage.</> },
  ];
  const idx = Math.min(idxBrut, ETAPES.length - 1), idE = ETAPES[idx].id;
  // en changeant d'étape : chauffe remise au début (ou à la fin), repère placé selon l'étape (état dérivé, mis à jour pendant le rendu)
  const [etapeVue, setEtapeVue] = useState(null);
  if (enGuide && etapeVue !== idE) {
    setEtapeVue(idE); C.setJoue(false);
    C.setT(['chauffe', 'pet'].includes(idE) ? 0 : DUREE);
    setMarq(['tangentes', 'pettg', 'plastifiant'].includes(idE) ? (idE === 'pettg' ? 40 : idE === 'plastifiant' ? 20 : 60) : null);
  }

  // ---------- exploration ----------
  const [choixP, setChoixP] = useState('pet-t'), [plast, setPlast] = useState(0), [endoHaut, setEndoHaut] = useState(true), [tang, setTang] = useState(false), [touche, setTouche] = useState(false);
  const pExplo = choixP === 'pvc' ? M.pvc(plast) : M.polymere(choixP);
  const changerP = v => { setChoixP(v); setTouche(true); C.setJoue(false); C.setT(0); setMarq(null); };
  const Tde = p => p.Tmin + (p.Tmax - p.Tmin) * Math.min(1, C.t / DUREE);

  // ---------- défis ----------
  const [typeDefi, setTypeDefi] = useState('tg'), [defi, setDefi] = useState(null);
  const nouveauDefi = t => { const r = M.hasard(); setDefi(t === 'tg' ? { genre: 'tg', d: M.tirageTg(r), rep: '', verifie: false, aide: false } : { genre: 'evt', d: M.tirageEvenement(r), rep: null, verifie: false }); setMarq(t === 'tg' ? -40 : null); };
  const choisirDefi = t => { setTypeDefi(t); nouveauDefi(t); };
  const changerMode = md => { setMode(md); C.setJoue(false); if (md === 'defi' && !defi) nouveauDefi(typeDefi); if (md === 'explore') { C.setT(0); setMarq(null); } };
  const majDefi = o => setDefi(d => ({ ...d, ...o, verifie: false }));
  const verifierTg = () => {
    const d = defi.d, x = lireNombre(defi.rep), ok = M.tgJuste(x, d.vrai, d.tolAbs);
    const w = d.p.w, brut = String(defi.rep ?? '').trim();
    let msg;
    if (ok) msg = `✓ Juste : T_g ≈ ${deg(d.vrai)} (lecture acceptée à ± 5 °C).`;
    else if (!brut) msg = 'Pas de réponse : saisissez une température en °C.';
    else if (!Number.isFinite(x)) msg = 'Ce n’est pas un nombre : écrivez par exemple 45 (sans unité).';
    else if (x < d.vrai && x >= d.vrai - 3.5 * w) msg = 'Trop bas : vous avez lu vers le début du saut. T_g se lit à mi-hauteur entre les deux lignes de base.';
    else if (x > d.vrai && x <= d.vrai + 3.5 * w) msg = 'Trop haut : vous avez lu vers la fin du saut. T_g se lit à mi-hauteur entre les deux lignes de base.';
    else msg = `${x > d.vrai ? 'Trop haut' : 'Trop bas'} : cherchez le saut de la ligne de base, puis la droite à mi-hauteur.`;
    setDefi(o => ({ ...o, verifie: true, ok, msg })); noterTg(ok);
  };
  const verifierEv = i => {
    const d = defi.d, ok = i === d.vrai;
    const msg = ok ? `✓ Juste : ${M.NOMS_EVT[d.vrai].toLowerCase()}.` : i === 'tg' ? 'Non : la courbe forme ici un pic, pas un saut de la ligne de base.' : d.vrai === 'tg' ? 'Non : ici la ligne de base fait un saut, ce n’est pas un pic.' : 'Non : regardez le sens du pic par rapport à la flèche « endo ».';
    setDefi(o => ({ ...o, rep: i, verifie: true, ok, msg })); noterEv(ok);
  };
  const dc = defi ? defi.d : null;

  // ---------- panneaux ----------
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
      <li><strong>Première chauffe à 10 °C/min</strong>. T<sub>g</sub>, T<sub>c</sub> et T<sub>f</sub> dépendent un peu de la vitesse de chauffe et de l’histoire thermique de l’échantillon (refroidissement, stockage) : les valeurs sont des ordres de grandeur, à ± 5 à 10 °C selon le grade.</li>
      <li><strong>Allure modélisée</strong> : l’axe des flux n’est pas gradué ; la hauteur des pics et des sauts n’est pas à l’échelle exacte. Seules les températures se lisent. Le petit pic de relaxation qui accompagne parfois T<sub>g</sub> n’est pas dessiné.</li>
      <li><strong>Lecture de T<sub>g</sub></strong> : on prend la température à mi-hauteur entre les deux lignes de base (méthode des tangentes). D’autres conventions existent (début du saut) : il faut toujours préciser laquelle on utilise.</li>
      <li><strong>Sens « endo »</strong> : il dépend de l’appareil et du logiciel. On le lit toujours sur le thermogramme avant d’interpréter un pic.</li>
      <li><strong>Valeurs</strong> : PET (T<sub>g</sub> 70 à 85 °C, cristallisation froide vers 135 °C, fusion 245 à 260 °C : NETZSCH) ; PS ≈ 100 °C ; PMMA ≈ 105 °C ; PP isotactique T<sub>g</sub> ≈ −10 °C et T<sub>f</sub> ≈ 165 °C ; PA 6,6 sec T<sub>g</sub> ≈ 50 °C et T<sub>f</sub> ≈ 262 °C (tables usuelles) ; PVC plastifié au DEHP : T<sub>g</sub> d’après un ajustement de données publiées (76 °C sans plastifiant, environ 32 °C à 18 %). Le PVC est traité comme amorphe (il contient en réalité quelques % de cristaux).</li>
      <li><strong>Domaine chauffé</strong> : on s’arrête avant la dégradation (PVC vers 160 à 180 °C, avec dégagement de chlorure d’hydrogène ; PS et PMMA vers 250 à 300 °C).</li>
      <li><strong>Chaînes et barreau</strong> : dessins schématiques, pas à l’échelle ; la chauffe est accélérée (quelques secondes au lieu d’une demi-heure).</li>
    </ul>);
  const panneauHypo = (<div style={styleBoite}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>);
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Comparez le PS et le PMMA : lequel reste rigide le plus haut en température ?</li>
        <li>Choisissez le PP : à 20 °C, ses zones amorphes sont-elles vitreuses ou caoutchouteuses ? Pourquoi une boîte en PP n’est-elle pas cassante ?</li>
        <li>Comparez le PET trempé et le PET refroidi lentement : quelles différences sur le thermogramme ? et sur les chaînes à 25 °C ?</li>
        <li>Passez au sens « endo vers le bas » : comment reconnaître alors la fusion ?</li>
        <li>Augmentez la teneur en DEHP du PVC : que devient T<sub>g</sub> ? et la largeur du saut ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Transition vitreuse : saut de la ligne de base ; T<sub>g</sub> à mi-hauteur entre les deux tangentes.</li>
        <li>Cristallisation : pic exothermique (T<sub>c</sub>) ; fusion des zones cristallines : pic endothermique (T<sub>f</sub>).</li>
        <li>Amorphe : T<sub>g</sub> seulement. Semi-cristallin : T<sub>g</sub> (zones amorphes) et T<sub>f</sub> (zones cristallines).</li>
        <li>Un plastifiant abaisse T<sub>g</sub>.</li>
      </ul>)}
    </Section>);

  // ---------- briques d'affichage ----------
  const barreChauffe = p => (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', maxWidth: 500, margin: '8px auto 0' }}>
      {C.joue ? <button onClick={() => C.setJoue(false)} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
        : <button onClick={() => { C.lancer(enGuide ? idE : 'explo'); setTouche(true); }} style={styleBouton(true, BLEU)}>{C.fin ? '↻ Rejouer la chauffe' : <><Pic n="play"/>Lancer la chauffe</>}</button>}
      <label style={{ flex: '1 1 160px', minWidth: 140 }}>
        <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Température : {deg(Tde(p))}</span>
        <input type="range" min={0} max={DUREE} step={DUREE / 700} value={C.t} aria-label="Température de la chauffe" aria-valuetext={deg(Tde(p))}
          onChange={ev => { C.setJoue(false); C.setT(Number(ev.target.value)); setTouche(true); }} style={{ width: '100%', minHeight: 32 }}/>
      </label>
      <span style={{ display: 'flex', gap: 4 }}>{[[1, '×1'], [0.5, '×½']].map(([v, t]) => <button key={v} onClick={() => C.setVit(v)} aria-pressed={C.vit === v} style={stylePetitBouton(C.vit === v, '#334155')}>{t}</button>)}</span>
    </div>);
  const vues = (p, T, fige) => (
    <div className="dsc-vues">
      <SvgChaines p={p} T={T} temps={temps} fige={fige} etroit={etroit}/>
      <SvgBarreau p={p} T={T} etroit={etroit}/>
    </div>);
  const thermo = (p, o = {}) => <SvgThermogramme p={p} etroit={etroit} {...o}/>;

  const sceneGuide = () => {
    if (idE === 'appareil') return <SvgAppareil etroit={etroit}/>;
    if (idE === 'lire') return thermo(PS, { titre: 'Thermogramme du polystyrène (PS)' });
    if (idE === 'pari') return <PariDessine {...PARI} etat={pari} setEtat={setPari}/>;
    if (idE === 'chauffe' || idE === 'pet') {
      const p = idE === 'chauffe' ? PS : PETT, T = Tde(p);
      return <div style={{ display: 'grid', gap: 8 }}>{thermo(p, { Tcur: T, titre: idE === 'chauffe' ? 'Polystyrène (PS), amorphe' : 'PET trempé' })}{barreChauffe(p)}{vues(p, T, !C.joue && reduitMouvement())}</div>;
    }
    if (idE === 'tangentes' || idE === 'pettg') {
      const p = idE === 'tangentes' ? PS : PETT, T = marq ?? p.Tmin;
      return <div style={{ display: 'grid', gap: 8 }}>{thermo(p, { tangentes: true, marqueur: marq, onMarqueur: setMarq, titre: idE === 'tangentes' ? 'Polystyrène (PS) : la méthode des tangentes' : 'PET trempé : la méthode des tangentes' })}
        <div style={{ fontSize: 13.5, color: VIOLET, fontWeight: 700, textAlign: 'center' }}>Faites glisser le repère violet le long de l’axe des températures.</div>{vues(p, T, false)}</div>;
    }
    if (idE === 'fusion') return <div style={{ display: 'grid', gap: 8 }}>{thermo(PETT, { titre: 'PET trempé' })}{vues(PETT, 258, false)}</div>;
    if (idE === 'semi') return <div style={{ display: 'grid', gap: 8 }}>{thermo(PETL, { titre: 'PET refroidi lentement (semi-cristallin)' })}{thermo(PETT, { titre: 'PET trempé (presque amorphe)' })}
      <div className="dsc-vues"><div><div style={{ fontSize: 13, fontWeight: 700, color: KIT.txt2, textAlign: 'center' }}>PET refroidi lentement, à 25 °C</div><SvgChaines p={PETL} T={25} temps={temps} etroit={etroit}/></div>
        <div><div style={{ fontSize: 13, fontWeight: 700, color: KIT.txt2, textAlign: 'center' }}>PET trempé, à 25 °C</div><SvgChaines p={PETT} T={25} temps={temps} etroit={etroit}/></div></div></div>;
    if (idE === 'cahier') return <div style={{ display: 'grid', gap: 8 }}>{thermo(PS, { titre: 'Polystyrène (PS)', noms: true })}{vues(PS, 90, false)}</div>;
    if (idE === 'plastifiant') {
      const p = M.pvc(plastGuide);
      return <div style={{ display: 'grid', gap: 8 }}>{thermo(p, { tangentes: true, marqueur: marq, onMarqueur: setMarq, titre: p.nom })}
        <label style={{ ...lbl, fontWeight: 700, display: 'block', maxWidth: 500, margin: '0 auto', width: '100%' }}>Teneur en DEHP (% en masse)
          <select value={plastGuide} onChange={ev => setPlastGuide(Number(ev.target.value))} style={{ ...champ, display: 'block', width: '100%' }}>{M.PLASTIFIANTS.map(c => <option key={c} value={c}>{c} %</option>)}</select></label>
        {vues(p, marq ?? 20, false)}</div>;
    }
    return <div style={{ display: 'grid', gap: 8 }}>{thermo(PETT, { titre: 'PET trempé', noms: true })}</div>;
  };

  const Texplo = marq != null && !C.joue ? marq : Tde(pExplo);   // le repère fixe la température montrée par les chaînes et le barreau (courbe alors tracée en entier)
  const etatE = M.etat(pExplo, Texplo);
  const exploration = (
    <div className="dsc-ex">
      <div className="dsc-a" style={{ display: 'grid', gap: 8 }}>
        {thermo(pExplo, { Tcur: marq != null && !C.joue ? null : Tde(pExplo), endoHaut, tangentes: tang, marqueur: marq, onMarqueur: v => { setMarq(v); setTouche(true); }, noms: true, titre: pExplo.nom })}
        {!touche && <div className="dsc-pulse" style={{ fontSize: 14, fontWeight: 700, color: '#c2410c', textAlign: 'center' }}>Lancez la chauffe : la courbe se trace pendant que les chaînes et le barreau réagissent.</div>}
        {barreChauffe(pExplo)}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', fontSize: 13.5 }}>
          {[['Température', deg(Texplo)], ['État', etatE.nom], ['Zones cristallines', `${Math.round(etatE.xc * 100)} %`]].map(([n, v]) => <div key={n} style={{ ...styleBoite, padding: '5px 10px', borderRadius: 12 }}><span style={{ color: KIT.txt2, fontWeight: 700 }}>{n} : </span><strong>{v}</strong></div>)}
        </div>
        {vues(pExplo, Texplo, false)}
      </div>
      <div className="dsc-c" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        <div style={styleBoite}>
          <label style={{ ...lbl, fontWeight: 700, display: 'block' }}>Polymère
            <select value={choixP} onChange={ev => changerP(ev.target.value)} style={{ ...champ, display: 'block', width: '100%' }}>
              {[['ps', 'Polystyrène (PS), amorphe'], ['pmma', 'PMMA, amorphe'], ['pvc', 'PVC, amorphe'], ['pet-t', 'PET trempé'], ['pet-l', 'PET refroidi lentement'], ['pp', 'Polypropylène (PP)'], ['pa66', 'Polyamide 6,6 (PA 6,6)']].map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select></label>
          {choixP === 'pvc' && <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Plastifiant (DEHP, % en masse)
            <select value={plast} onChange={ev => { setPlast(Number(ev.target.value)); setTouche(true); }} style={{ ...champ, display: 'block', width: '100%' }}>{M.PLASTIFIANTS.map(c => <option key={c} value={c}>{c} %</option>)}</select></label>}
          <label style={{ ...lbl, fontWeight: 700, display: 'block', marginTop: 8 }}>Sens d’affichage
            <select value={endoHaut ? 'h' : 'b'} onChange={ev => { setEndoHaut(ev.target.value === 'h'); setTouche(true); }} style={{ ...champ, display: 'block', width: '100%' }}><option value="h">endothermique vers le haut</option><option value="b">endothermique vers le bas</option></select></label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            <button onClick={() => { setTang(x => !x); setTouche(true); }} aria-pressed={tang} style={stylePetitBouton(tang, BLEU)}>Tangentes de T<sub>g</sub></button>
            <button onClick={() => { setMarq(m => (m == null ? Math.round(pExplo.Tg) : null)); setTouche(true); }} aria-pressed={marq != null} style={stylePetitBouton(marq != null, VIOLET)}>Repère de lecture</button>
          </div>
          <div style={{ marginTop: 8, fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5 }}>Faites glisser le repère violet sur le thermogramme : les chaînes et le barreau montrent l’état du matériau à cette température. {pExplo.deg || ''}</div>
        </div>
      </div>
    </div>);

  const voletDefi = defi && (<div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
      {[['tg', 'Lire T_g'], ['evt', 'Quel événement ?']].map(([t, l]) => <button key={t} onClick={() => choisirDefi(t)} aria-pressed={typeDefi === t} style={stylePetitBouton(typeDefi === t, BLEU)}>{l}</button>)}
    </div>
    {defi.genre === 'tg' ? <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : quelle est la T<sub>g</sub> de ce PVC ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Un fabricant de tuyaux reçoit un PVC plastifié dont il ne connaît pas la teneur en plastifiant. Il fait une DSC (chauffe à 10 °C/min). Lisez la température de transition vitreuse T<sub>g</sub>, en °C (à l’unité près ; une lecture à ± 5 °C est acceptée).</div>
      <label style={{ ...lbl, fontWeight: 700 }}>T<sub>g</sub> = <input inputMode="decimal" value={defi.rep} onChange={ev => majDefi({ rep: ev.target.value })} aria-label="Température de transition vitreuse en °C" style={{ ...champ, width: 100 }}/> °C</label>
      <div style={{ marginTop: 6 }}><button onClick={() => setDefi(o => ({ ...o, aide: !o.aide }))} aria-pressed={defi.aide} style={stylePetitBouton(defi.aide, BLEU)}>{defi.aide ? 'Masquer les tangentes' : 'Tracer les tangentes'}</button></div>
      <IndiceDefi cache={defi.verifie && defi.ok}>Repérez le saut de la ligne de base. Prolongez la ligne de base avant et après le saut ; T<sub>g</sub> est la température où la droite à mi-hauteur entre les deux coupe la courbe. Le repère violet affiche la température.</IndiceDefi>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
        <button onClick={verifierTg} style={styleBouton(true, '#15803d')}>Vérifier</button>
        <button onClick={() => nouveauDefi('tg')} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      </div>
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(<>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</>)}</div>}
      <VoirCorrection visible={defi.verifie && !defi.ok && !!String(defi.rep).trim()} key={defi.msg}>
        Les tangentes (lignes de base avant et après le saut) et la droite à mi-hauteur donnent <strong>T<sub>g</sub> ≈ {deg(dc.vrai)}</strong>. Le saut s’étend environ de {deg(dc.vrai - 2.2 * dc.p.w)} à {deg(dc.vrai + 2.2 * dc.p.w)} : lire le début ou la fin du saut donne une valeur trop basse ou trop haute.
      </VoirCorrection>
    </> : <>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : que se passe-t-il au point marqué « ? » ?</div>
      <div style={{ ...lbl, marginBottom: 6 }}>Thermogramme d’un échantillon de {dc.p.nom}, chauffé à 10 °C/min. Attention au sens d’affichage : regardez la flèche « endo ».</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {['tf', 'tg', 'tc'].map(k => <button key={k} onClick={() => verifierEv(k)} aria-pressed={defi.rep === k} style={{ ...stylePetitBouton(defi.rep === k, BLEU), textAlign: 'left', minHeight: 42 }}>{M.NOMS_EVT[k]}</button>)}
      </div>
      <IndiceDefi cache={defi.verifie && defi.ok}>Un saut de la ligne de base : transition vitreuse. Un pic dans le sens « endo » : le polymère absorbe de l’énergie. Un pic dans le sens opposé : il en libère.</IndiceDefi>
      <div style={{ marginTop: 10 }}><button onClick={() => nouveauDefi('evt')} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button></div>
      {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{defi.ok ? defi.msg : `✗ ${defi.msg}`}</div>}
      <VoirCorrection visible={defi.verifie && !defi.ok} key={`${defi.rep}${dc.e.T}`}>
        Sur ce thermogramme, le sens endothermique est {dc.endoHaut ? 'vers le haut' : 'vers le bas'}. Au point marqué, vers {deg(dc.e.T)} : <strong>{M.NOMS_EVT[dc.vrai].toLowerCase()}</strong>.
      </VoirCorrection>
    </>}
  </div>);
  const sceneDefi = () => {
    if (!defi) return null;
    if (defi.genre === 'tg') return thermo(dc.p, { tangentes: defi.aide, marqueur: marq, onMarqueur: v => { setMarq(v); }, titre: 'PVC plastifié de composition inconnue' });
    return thermo(dc.p, { endoHaut: dc.endoHaut, fleche: dc.e, titre: 'Thermogramme à interpréter', label: `Thermogramme à interpréter, phénomènes endothermiques ${dc.endoHaut ? 'vers le haut' : 'vers le bas'} ; une flèche marquée d’un point d’interrogation désigne un événement.` });
  };

  return (
    <div ref={refL} style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .dsc-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .dsc-l1.cote { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); } }
        .dsc-ex { display: grid; gap: 10px; max-width: 1060px; margin: 0 auto; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { .dsc-ex { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); } .dsc-ex > .dsc-a { grid-column: 1; grid-row: 1; } .dsc-ex > .dsc-c { grid-column: 2; grid-row: 1; } }
        .dsc-vues { display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr); max-width: 680px; margin: 0 auto; width: 100%; }
        @media (min-width: 620px) { .dsc-vues { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
        @keyframes dsc-p { 0%,100% { opacity: 1 } 50% { opacity: .55 } } .dsc-pulse { animation: dsc-p 1.8s ease-in-out infinite }
        @media (prefers-reduced-motion: reduce) { .dsc-pulse { animation: none } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Thermogramme DSC : transition vitreuse, cristallisation et fusion</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>On chauffe un polymère : la DSC enregistre ce qu’il absorbe ou libère comme énergie. Que lire sur la courbe ?</div>
      {!enExplore && <div className={`dsc-l1${enGuide || (enDefi && defi) ? ' cote' : ''}`}>
        {enGuide ? <div><CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={<span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(true, BLEU)}><Pic n="target"/>Défis</button></span>}/></div>
          : enDefi ? <div>{defi && <div style={styleBoite}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.${defi.genre}`} etat={defi.genre === 'tg' ? suiviTg : suiviEv}/></div>}</div> : null}
        <div>
          {enGuide && sceneGuide()}
          {enDefi && sceneDefi()}
          {enDefi && <div style={{ marginTop: 10 }}>{panneauHypo}</div>}
        </div>
      </div>}
      {enExplore && <div>
        {exploration}
        <div style={{ maxWidth: 920, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enGuide && idx >= ETAPES.length - 1 && <div style={{ marginBottom: 12 }}>{panneauHypo}</div>}
    </div>
  );
}
