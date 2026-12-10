import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useEffect, useMemo, useRef } from "react";
import { cardStyle, fmt, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton,
  styleBoite, Section, LigneMesure, Curseur, BoutonsModes, lireNombre, proche, avecIndices, IndiceDefi, VoirSolution, BoiteSolution } from "../commun";
import BoucleRegulation from "./regulationBoucle";
import { SchemaChateau, COUL, H_FOND, H_TROP, ecrireTransfert, lireTransfert, effacerTransfert } from "./chateauEau";
import { Pic } from "../Pictos";
import { FicheBoucle, FicheTOR, FicheCycle, FicheP, FicheComparaison } from "./RegulationNiveauFiches";

const SIM_ID = 5;
declarerDefis(SIM_ID, [['principal', 'Régler la régulation du château d’eau']]);

// ====================================================
// RÉGULATION DU NIVEAU D'UN CHÂTEAU D'EAU — TOR, P, PI (Terminale STL)
// Modèle : S · dH/dt = Q_pompe − Q_puisage, réservoir entre 30 m (fond) et 36 m (trop-plein).
// Section S = 720 m², calée sur le graphique du programme Python de l'activité « TOR château d'eau ».
// ====================================================

const S = 720;                  // m², section du réservoir
const H0 = 33;                  // m, hauteur initiale
const DT = 0.05;                // h, pas de calcul
const CONSO = 150;              // L par jour et par habitant (notre-environnement.gouv.fr, 2020)

// Profil de consommation sur une journée (moyenne 1) : creux la nuit, pics le matin et le soir
const PROFIL_JOUR = (() => {
  const brut = Array.from({ length: 24 }, (_, h) =>
    0.35 + 1.1 * Math.exp(-((h - 8) ** 2) / 3) + 0.9 * Math.exp(-((h - 20) ** 2) / 3) + (h >= 9 && h <= 18 ? 0.55 : 0));
  const m = brut.reduce((a, b) => a + b, 0) / 24;
  return brut.map(x => x / m);
})();
function debitPuisage(t, Qp, profil) {
  if (profil === 'journee') {
    const h = t % 24, i = Math.floor(h), f = h - i;
    return Qp * (PROFIL_JOUR[i] * (1 - f) + PROFIL_JOUR[(i + 1) % 24] * f);
  }
  if (profil === 'incendie') return Qp + (t >= 200 && t < 206 ? 120 : 0);
  return Qp;
}

// Simulation complète sur la durée choisie
function simuler(p) {
  const { mode, hBas, hHaut, consigne, Kp, Ti, Qmax, Qp, profil, retard, duree, hInit = H0 } = p;
  const n = Math.round(duree / DT), nRet = Math.round(retard / DT);
  let H = hInit, Y = 0, integ = 0, perdu = 0, penurie = 0, demarrages = 0, marche = 0, yPrec = 0;
  const histH = [], pts = [];
  for (let k = 0; k <= n; k++) {
    const t = k * DT;
    histH.push(H);
    const Hmes = histH[Math.max(0, histH.length - 1 - nRet)];
    // Régulateur
    if (mode === 'tor') {
      // « ≥ » et « ≤ » plutôt que « > » et « < » : le niveau ne peut pas dépasser le trop-plein (36 m) ni descendre sous le fond
      // (30 m) ; avec des seuils réglés exactement sur ces valeurs, une comparaison stricte ne basculerait jamais.
      if (Hmes >= hHaut) Y = 0; else if (Hmes <= hBas) Y = 100;
    } else {
      const e = consigne - Hmes;
      const Yc = Kp * e + (mode === 'pi' ? (Kp / Ti) * integ : 0);
      // Anti-emballement : on cesse d'intégrer quand la commande est en butée et que l'écart l'y pousse encore
      if (mode === 'pi' && !((Yc >= 100 && e > 0) || (Yc <= 0 && e < 0))) integ += e * DT;
      Y = Math.min(100, Math.max(0, Yc));
    }
    if (Y > 0 && yPrec === 0) demarrages++;
    yPrec = Y;
    const Qpompe = Qmax * Y / 100;
    const Qdem = debitPuisage(t, Qp, profil);
    if (k % 10 === 0) pts.push({ t, H, Qpompe, Qp: Qdem, Y });
    marche += (Y / 100) * DT;
    // Bilan de matière sur le réservoir
    let Hn = H + (Qpompe - Qdem) * DT / S;
    if (Hn > H_TROP) { perdu += (Hn - H_TROP) * S; Hn = H_TROP; }
    if (Hn < H_FOND) { penurie += DT; Hn = H_FOND; }
    H = Hn;
  }
  // Régime établi en TOR : cycles complets entre deux démarrages
  const fronts = [];
  for (let i = 1; i < pts.length; i++) if (pts[i].Y > 0 && pts[i - 1].Y === 0) fronts.push(i);
  let utilisation = null, periode = null;
  if (fronts.length >= 2) {
    const a = fronts[0], b = fronts[fronts.length - 1];
    let on = 0;
    for (let i = a; i < b; i++) on += pts[i].Y / 100;
    utilisation = on / (b - a);
    periode = (pts[b].t - pts[a].t) / (fronts.length - 1);
  }
  const fin = pts.filter(q => q.t >= duree - 24);
  const Hfin = fin.reduce((s, q) => s + q.H, 0) / Math.max(1, fin.length);
  const apres = pts.filter(q => q.t >= 72);
  const ecartMax = apres.length ? Math.max(...apres.map(q => Math.abs(q.H - consigne))) : null;
  return { pts, perdu, penurie, demarrages, utilisation, periode, Hfin, ecartMax };
}

// Seuils d'alerte : on ignore les dépassements infimes dus au pas de calcul quand un seuil est réglé pile sur 30 ou 36 m

// Garde seulement les pièges dont la fenêtre de détection ne recouvre pas celle de la bonne réponse (±max(tol, 4 %) autour du piège)
const piegesValides = (vrai, tol, liste) => liste.filter(([v]) => isFinite(v) && Math.abs(v - vrai) > Math.max(tol, 0.04) * Math.abs(v) + tol * Math.abs(vrai));

const NOMS_PROFIL = { constant: 'consommation constante', journee: 'journée type', incendie: 'incendie à t = 200 h' };
// Menu déroulant à libellé au-dessus (une seule ligne, hauteur ≥ 42 px) : remplace les rangées de boutons de choix
function Menu({ nom, valeur, onChange, options, aide }) {
  return (
    <label style={{ display: 'block', marginBottom: 8 }}>
      <span style={{ display: 'block', fontSize: 13.5, color: KIT.txt2, fontWeight: 700, marginBottom: 3 }}>{nom}</span>
      <select value={valeur} onChange={e => onChange(e.target.value)} style={{ width: '100%', minHeight: 42, fontSize: 14.5, padding: '6px 8px', border: `1.5px solid ${KIT.bord}`, borderRadius: 8, background: 'white', color: KIT.txt }}>
        {options.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
      </select>
      {aide && <span style={{ display: 'block', fontSize: 12.5, color: KIT.txt2, marginTop: 2 }}>{aide}</span>}
    </label>
  );
}
const INDICE_Q = {"v": "Nombre d’habitants × consommation par personne et par jour, en convertissant les litres en m³.", "q": "Débit = frac(volume consommé par jour|24 h).", "u": "Taux d’utilisation = frac(débit de puisage × 100|débit de la pompe)."};
export function Simulation5({ naviguer }) {
  const [tr] = useState(lireTransfert);                      // réglages venus de « Point de fonctionnement », s'il y en a
  useEffect(() => { if (tr) effacerTransfert(); }, []);
  const [mode, setMode] = useState(() => modeOuverture('reg-niveau-v1'));
  useSignalerMode(mode);
  const [suiviDefi, noterDefi, noterVue] = useCompteurDefi();
  const [ouverts, setOuverts] = useState({ commandes: true, mesures: true });
  const [regul, setRegul] = useState(tr ? 'p' : 'tor');       // tor | p | pi
  const [hBas, setHBas] = useState(31);
  const [hHaut, setHHaut] = useState(33);
  const [consigne, setConsigne] = useState(tr ? tr.consigne : 33);
  const [Kp, setKp] = useState(tr ? tr.Kp : 20);
  const [Ti, setTi] = useState(50);
  const [Qmax, setQmax] = useState(tr ? tr.Qmax : 100);
  const [Qp, setQp] = useState(tr ? tr.Qp : 20);
  const [profil, setProfil] = useState('constant');
  const [retard, setRetard] = useState(0);
  const [duree, setDuree] = useState(1000);
  const [hInit, setHInit] = useState(H0);                // niveau initial du réservoir
  const [tCur, setTCur] = useState(null);                   // instant affiché sur le schéma (null = fin)
  const [lecture, setLecture] = useState(false);
  const [survol, setSurvol] = useState(null);
  const [guide, setGuide] = useEtatPersistant('reg-niveau-v1', { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [defi, setDefi] = useState(null);
  const [hypoOuv, setHypoOuv] = useState(false);

  const enGuide = mode === 'guide';
  const sim = useMemo(() => simuler({ mode: regul, hBas, hHaut, consigne, Kp, Ti, Qmax, Qp, profil, retard, duree, hInit }),
    [regul, hBas, hHaut, consigne, Kp, Ti, Qmax, Qp, profil, retard, duree, hInit]);
  const tAff = tCur == null ? duree : Math.min(tCur, duree);
  const ptCur = sim.pts[Math.min(sim.pts.length - 1, Math.round(tAff / (DT * 10)))];

  // Lecture animée : le schéma suit la simulation dans le temps (20 s pour toute la durée)
  const refDuree = useRef(duree); refDuree.current = duree;
  useEffect(() => {
    if (!lecture) return;
    let prec = performance.now(), id;
    const pas = now => {
      const dt = (now - prec) / 1000; prec = now;
      let fini = false;
      setTCur(t => {
        const n = (t == null ? 0 : t) + dt * refDuree.current / 20;
        if (n >= refDuree.current) { fini = true; return refDuree.current; }
        return n;
      });
      if (fini) setLecture(false); else id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [lecture]);

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const etape = guide.etape;
  const vu = k => !enGuide || etape >= k;
  const rev = { courbes: vu(4), seuils: vu(4), puisage: vu(8), regul: vu(10), kp: vu(10), ti: vu(13), mesuresTor: vu(8) };   // parcours : un élément apparaît à l'étape qui l'introduit
  const seuilsOk = Math.abs(hBas - 30) < 0.05 && Math.abs(hHaut - 36) < 0.05;
  const qp45 = Math.abs(Qp - 45) < 0.5 || Math.abs(Qp - 44) < 0.5;
  const enP = regul === 'p', enPI = regul === 'pi';
  const codeTOR = (
    <pre style={{ background: '#0f172a', color: '#e2e8f0', borderRadius: 6, padding: '8px 10px', fontSize: 13, overflowX: 'auto', margin: '6px 0' }}>{
`Qv_pompe_new = (
    A if H > B else
    C if H < D else
    Qv_pompe )`}</pre>
  );
  // Parcours borné au programme de TSTL (boucle, TOR, comparaison avec P et PI, écart statique, critères) : 15 étapes.
  // Le formalisme P/PI (calcul de Y, de l'écart avec Kp) et le réglage fin de Ti restent en exploration libre et en défi.
  const ETAPES = [
    { titre: 'La boucle de régulation (1/3)', focus: ['reservoir', 'pompe', 'maison'],
      texte: <>Un château d'eau stocke l'eau potable en hauteur. Une <strong>pompe</strong> monte l'eau jusqu'au <strong>réservoir</strong> ;
        elle redescend par gravité vers les habitations, où les abonnés ouvrent leurs <strong>robinets</strong>. Le réservoir sert de
        <strong> tampon</strong> entre le débit demandé par les abonnés et celui de la pompe. On veut contrôler la hauteur d'eau : un capteur la
        mesure, un régulateur commande la pompe.</>,
      tache: { type: 'qcm', q: 'Quelle est la grandeur réglée ?', options: ['La hauteur d’eau H du réservoir', 'Le débit de la pompe du château', 'Le débit de puisage des abonnés'], bonne: 0,
        expl: 'C’est la grandeur que l’on veut maintenir : la hauteur d’eau.', indice: "C’est la grandeur que l’on veut maintenir à sa consigne." } },
    { titre: 'La boucle de régulation (2/3)', focus: ['pompe'],
      texte: <>Pour agir sur la hauteur d'eau, le régulateur dispose d'un seul moyen.</>,
      tache: { type: 'qcm', q: 'Quelle est la grandeur réglante ?', options: ['La hauteur d’eau H du réservoir', 'Le débit de la pompe du château', 'Le débit de puisage des abonnés'], bonne: 1,
        expl: 'Le régulateur agit sur la pompe : c’est son débit qui permet de corriger la hauteur.', indice: "C’est celle sur laquelle agit le régulateur, par l’intermédiaire de l’actionneur, pour corriger l’écart." } },
    { titre: 'La boucle de régulation (3/3)', focus: ['maison'],
      texte: <>Les abonnés ouvrent et ferment leurs robinets quand ils le veulent.</>,
      tache: { type: 'qcm', q: 'Quelle est la grandeur perturbatrice ?', options: ['La hauteur d’eau H du réservoir', 'Le débit de la pompe du château', 'Le débit de puisage des abonnés'], bonne: 2,
        expl: 'Le débit de puisage fait varier la hauteur sans que le régulateur le décide.', indice: "Elle n’est pas commandée par le régulateur, mais elle fait varier la grandeur réglée." } },
    { titre: 'La régulation tout-ou-rien', focus: ['pompe'], retenirTitre: 'À retenir : les trois grandeurs d’une boucle', retenir: <FicheBoucle/>,
      texte: <>Le haut du réservoir est à <strong>36 m</strong> du sol, le bas à <strong>30 m</strong>. La pompe est régulée en
        <strong> tout-ou-rien</strong> (TOR) : si l'eau atteint le haut du réservoir, on arrête la pompe ; si elle atteint le bas, on la démarre.</>,
      tache: { type: 'qcm', q: 'En TOR, quelles valeurs peut prendre la commande de l’actionneur ?', options: ['Seulement deux valeurs : 0 % et 100 %', 'Toutes les valeurs entre 0 % et 100 %'], bonne: 0, indice: "TOR signifie « tout ou rien »." } },
    { titre: 'Régler les seuils', focus: ['reservoir'],
      texte: <>La régulation TOR utilise deux <strong>seuils</strong> de hauteur : le seuil haut (à ne pas dépasser : le haut du réservoir, 36 m) et le
        seuil bas (le fond du réservoir, 30 m). Les courbes et les réglages sont apparus. Au départ, les seuils sont réglés sur 31 et 33 m : le
        réservoir est mal utilisé. Réglez le seuil bas sur <strong>30 m</strong> et le seuil haut sur <strong>36 m</strong>, et regardez les courbes changer.</>,
      tache: { type: 'action', ok: seuilsOk, consigne: <>Seuil bas : {fmt(hBas, 1)} m {Math.abs(hBas - 30) < 0.05 ? <Pic n="ok"/> : '⬜'}{'   '}Seuil haut : {fmt(hHaut, 1)} m {Math.abs(hHaut - 36) < 0.05 ? <Pic n="ok"/> : '⬜'}</> } },
    { titre: 'Le débit de la pompe', focus: ['pompe'], retenirTitre: 'À retenir : la régulation tout-ou-rien', retenir: <FicheTOR/>,
      texte: <>Lisez la courbe verte du débit de la pompe (en bas) : quand la pompe tourne, elle fonctionne à son débit maximal.</>,
      tache: { type: 'num', q: <>Débit maximal de la pompe Q<sub>v,pompe,MAX</sub></>, unite: 'm³/h', vrai: Qmax, tol: 0.02,
        aide: 'Lecture graphique, sans calcul : valeur du palier haut de la courbe verte (pompe en marche).',
        pieges: piegesValides(Qmax, 0.02, [[Qp, 'C’est le débit de puisage (la consommation des abonnés), pas le débit de la pompe.']]), indice: "Lisez l’ordonnée du palier haut de la courbe, en m³/h." } },
    { titre: 'Le programme de régulation', focus: [],
      texte: <>Dans le programme Python de la régulation, le débit de la pompe à l'instant suivant s'écrit :{codeTOR}
        Autrement dit : le débit vaut A si H &gt; B, C si H &lt; D, et sinon il ne change pas.</>,
      tache: { type: 'qcm', q: 'Quelle est la bonne façon de compléter A, B, C et D ?',
        options: ['A = Qv_pompe_MIN ; B = H_seuil_haut ; C = Qv_pompe_MAX ; D = H_seuil_bas',
          'A = Qv_pompe_MAX ; B = H_seuil_haut ; C = Qv_pompe_MIN ; D = H_seuil_bas',
          'A = Qv_pompe_MIN ; B = H_seuil_bas ; C = Qv_pompe_MAX ; D = H_seuil_haut'], bonne: 0,
        expl: 'Au-dessus du seuil haut on arrête la pompe, sous le seuil bas on la démarre, et entre les deux on garde l’état précédent : c’est ce qui crée les cycles.', indice: "Au-dessus du seuil haut, que doit faire la pompe ? Et sous le seuil bas ?" } },
    { titre: 'Le débit de puisage d’une ville', focus: ['maison'],
      texte: <>En 2020, en France, la consommation d'eau potable était de l'ordre de <strong>150 L par jour et par personne</strong>
        (notre-environnement.gouv.fr). Le château d'eau alimente une ville de <strong>7200 habitants</strong>. On suppose que la consommation est la même à toute heure de la journée.</>,
      tache: { type: 'num', q: <>Débit de puisage Q<sub>v,puisage</sub></>, unite: 'm³/h', vrai: 45, tol: 0.01,
        calcul: () => ['Hypothèse : chaque habitant consomme en moyenne 150 L par jour, à débit constant sur la journée.', `Volume par jour : 7200 × 150 L = ${fmt(7200 * 150, 0)} L = ${fmt(7200 * 0.15, 0)} m³ (1 m³ = 1000 L).`,
          `Q_v,puisage = V / Δt = ${fmt(7200 * 0.15, 0)} m³ / 24 h = ${fmt(7200 * 0.15 / 24, 0)} m³/h.`],
        pieges: [[7200 * 0.15, 'C’est le volume de la journée entière (en m³) : divisez-le par la durée (24 h) pour obtenir un débit en m³/h.'], [7200 * 150 / 24, 'Convertissez les litres en m³ : 1 m³ = 1000 L.'],
          [7200 * 0.15 * 24, 'Il y a 24 heures dans une journée : on divise.'], [7200 * 0.15 / 86400, 'La durée doit être en heures (24 h), puisque le débit est demandé en m³/h : ne convertissez pas en secondes.']],
        indice: "Volume par jour = habitants × 150 L (converti en m³) ; débit = frac(volume par jour|24 h)." } },
    { titre: 'Le taux d’utilisation de la pompe', focus: ['pompe'],
      texte: <>Le réglage du débit de puisage est apparu, avec les mesures de la pompe. Réglez-le sur la valeur que vous venez de calculer
        (<strong>Q<sub>v,puisage</sub> = 45 m³/h</strong>), seuils sur 30 et 36 m. Sur un cycle, la pompe tourne pendant une durée t<sub>marche</sub>, puis reste
        arrêtée : le taux d'utilisation vaut t<sub>marche</sub> / durée d'un cycle. Survolez les courbes pour lire les instants précis.</>,
      tache: { type: 'num', q: 'Taux d’utilisation de la pompe sur un cycle (à 1 % près)', unite: '%', vrai: (sim.utilisation || 0.45) * 100, tol: 0.05,
        bloque: qp45 && seuilsOk ? null : 'Réglez le débit de puisage sur 45 m³/h et les seuils sur 30 et 36 m.',
        aide: 'Repérez deux démarrages successifs de la pompe, et la durée pendant laquelle elle tourne entre les deux (mesure sur le graphique, sans formule : taux = t_marche / durée d’un cycle).',
        pieges: piegesValides((sim.utilisation || 0.45) * 100, 0.05, [[100 - (sim.utilisation || 0.45) * 100, 'Vous avez donné la part du temps où la pompe est à l’arrêt. Le taux d’utilisation est t_marche / durée du cycle.'],
          [sim.utilisation || 0.45, 'Donnez le taux en pourcentage : multipliez la fraction par 100.']]), indice: "Taux = frac(durée de marche × 100|durée du cycle)." } },
    { titre: 'Rapprocher les seuils ?', focus: ['reservoir'], retenirTitre: 'À retenir : cycle et taux d’utilisation', retenir: <FicheCycle/>,
      texte: <>Les mesures (nombre de démarrages, durée d'un cycle) sont affichées. Essayez des seuils plus proches, par
        exemple 32 et 34 m, puis revenez à 30 et 36 m.</>,
      tache: { type: 'qcm', q: 'Si l’on rapproche les seuils…', options: ['la pompe démarre plus souvent, et s’use plus vite', 'la pompe tourne plus longtemps sur chaque cycle', 'le niveau devient instable et déborde du réservoir'], bonne: 0,
        expl: 'Les cycles sont plus courts, mais le taux d’utilisation reste le même (le volume pompé sur un cycle égale le volume puisé). Le réservoir joue moins bien son rôle de tampon.', indice: "Avec des seuils proches, le niveau passe plus vite d’un seuil à l’autre. Combien de cycles par heure ?" } },
    { titre: 'La régulation proportionnelle', focus: ['pompe'],
      texte: <>Avec une pompe à vitesse variable, on peut faire mieux que tout-ou-rien. En régulation <strong>proportionnelle</strong> (P), la commande de la
        pompe est proportionnelle à l'écart entre la consigne et le niveau : plus le niveau est loin de la consigne, plus la pompe tourne vite. Les réglages
        sont apparus : passez en mode <strong>P</strong>, avec une consigne de 33 m et un gain K<sub>p</sub> = 20 %/m.</>,
      tache: { type: 'qcm', q: 'Où le niveau se stabilise-t-il ?', options: ['Exactement à la consigne, avec un écart nul', 'Un peu en dessous de la consigne : il reste un écart', 'Il ne se stabilise jamais : il oscille toujours autour'], bonne: 1,
        bloque: !enP ? 'Passez d’abord en régulation P.' : null,
        expl: 'C’est l’écart statique, typique de la régulation proportionnelle.', indice: "Pour que la pompe fournisse un débit non nul, il faut une commande non nulle. Est-ce possible si l’écart est nul ?" } },
    { titre: 'L’écart statique', focus: ['reservoir'],
      texte: <>Le niveau est stabilisé. L'<strong>écart statique</strong> est la différence entre la consigne ({fmt(consigne, 1)} m) et le niveau stabilisé. Dans les mesures,
        lisez le niveau moyen sur les dernières 24 h.</>,
      tache: { type: 'num', q: 'Écart statique : consigne − niveau stabilisé', unite: 'm', vrai: consigne - sim.Hfin, tol: 0.04,
        bloque: !enP ? 'Restez en régulation P.' : null,
        calcul: () => ['Écart statique = consigne − niveau stabilisé.', `Consigne : ${fmt(consigne, 1)} m ; niveau stabilisé lu dans les mesures : ${fmt(sim.Hfin, 2)} m.`, `Écart statique = ${fmt(consigne, 1)} − ${fmt(sim.Hfin, 2)} = ${fmt(consigne - sim.Hfin, 2)} m.`],
        pieges: [[sim.Hfin, 'C’est le niveau stabilisé. L’écart statique est la différence entre la consigne et ce niveau.']], indice: "Écart statique = consigne − niveau stabilisé (lu dans les mesures)." } },
    { titre: 'Augmenter le gain', focus: ['reservoir'],
      texte: <>Augmentez K<sub>p</sub>, par exemple à 80 %/m, et observez le niveau.</>,
      tache: { type: 'qcm', q: 'Quand Kp augmente, l’écart statique…', options: ['diminue sans s’annuler', 'augmente en proportion', 'ne change pas du tout'], bonne: 0,
        expl: 'Mais il ne s’annule jamais. Et dans un vrai système, avec des retards de mesure, un gain trop fort fait osciller le niveau (essayez le retard en exploration libre).', indice: "Plus le gain est grand, plus la pompe réagit fort à un petit écart." } },
    { titre: 'La régulation proportionnelle-intégrale', focus: ['pompe'], retenirTitre: 'À retenir : la régulation proportionnelle', retenir: <FicheP/>,
      texte: <>Le régulateur <strong>PI</strong> ajoute une action intégrale : tant qu'il reste un écart, la commande continue d'évoluer. Passez en mode <strong>PI</strong>
        (K<sub>p</sub> = 20 %/m). Un réglage supplémentaire est apparu, le temps intégral T<sub>i</sub> : vous pourrez le faire varier ensuite (trop petit, le niveau oscille).</>,
      tache: { type: 'qcm', q: 'Que devient l’écart statique ?', options: ['Il disparaît : le niveau finit par rejoindre la consigne', 'Il double, car l’action intégrale s’ajoute au P', 'Il ne change pas, l’action intégrale n’y fait rien du tout'], bonne: 0,
        bloque: !enPI ? 'Passez d’abord en régulation PI.' : Math.abs(Kp - 20) > 0.5 ? 'Remettez Kp sur 20 %/m.' : null, indice: "L’action intégrale continue d’augmenter la commande tant qu’il reste un écart." } },
    { titre: 'Bilan : quelle régulation choisir ?', focus: [], retenirTitre: 'À retenir : TOR, P, PI et critères de performance', retenir: <FicheComparaison/>,
      texte: <>Le TOR est simple et robuste, mais la pompe fonctionne par cycles. Le P donne une commande progressive, avec un écart statique. Le PI supprime cet écart, mais doit être bien réglé pour ne pas osciller. Explorez
        librement (consommation variable sur la journée, incendie, retard de mesure…) ou relevez le défi.</>,
      tache: { type: 'qcm', q: 'Pour une pompe qui ne peut être qu’en marche ou à l’arrêt, quelle régulation utiliser ?', options: ['TOR (commande tout ou rien)', 'P (proportionnelle)', 'PI (proportionnelle et intégrale)'], bonne: 0,
        expl: 'Les régulations P et PI demandent un actionneur capable de prendre toutes les valeurs entre 0 et 100 % (pompe à vitesse variable).', indice: "Une pompe à deux états peut-elle recevoir une commande intermédiaire ?" } },
  ];
  const et = ETAPES[Math.min(etape, ETAPES.length - 1)];
  const hl = id => enGuide && et.focus.includes(id);

  // ════════════════ SCHÉMA DU CHÂTEAU D'EAU (maquette commune avec « Point de fonctionnement ») ════════════════
  const Hc = ptCur ? ptCur.H : hInit, Yc = ptCur ? ptCur.Y : 0;
  const schema = <div><SchemaChateau regul={regul} hHaut={hHaut} hBas={hBas} consigne={consigne} H={Hc} Y={Yc} t={tAff}
    perdu={sim.perdu} penurie={sim.penurie} hl={hl}/></div>;

  // ════════════════ COURBES H(t) ET Q(t) ════════════════
  const W = 470, gx = 46, dx = 10, HH = 200, HQ = 120, gap = 34;
  const X = t => gx + (t / duree) * (W - gx - dx);
  const hMin = 28, hMax = 38;
  const YH = h => 12 + (1 - (h - hMin) / (hMax - hMin)) * (HH - 24);
  const qMax = Math.max(100, Qmax, ...sim.pts.map(q => q.Qp)) * 1.05;
  const YQ = q => HH + gap + (1 - q / qMax) * (HQ - 12) + 4;
  const chemin = (f, g) => sim.pts.map((q, i) => `${i ? 'L' : 'M'}${X(q.t).toFixed(1)},${g(f(q)).toFixed(1)}`).join(' ');
  const pasT = duree <= 200 ? 50 : duree <= 500 ? 100 : 200;
  const refSvg = useRef(null);
  function survoler(ev) {
    const r = refSvg.current.getBoundingClientRect();
    const xs = (ev.clientX - r.left) / r.width * W;
    const t = Math.min(duree, Math.max(0, (xs - gx) / (W - gx - dx) * duree));
    setSurvol(sim.pts[Math.min(sim.pts.length - 1, Math.round(t / (DT * 10)))]);
  }
  const courbes = (
    <div>
      <svg ref={refSvg} viewBox={`0 0 ${W} ${HH + gap + HQ + 42}`} onMouseMove={survoler} onMouseLeave={() => setSurvol(null)}
        role="img" aria-label="Hauteur d'eau et débits en fonction du temps"
        style={{ width: '100%', height: 'auto', display: 'block', background: 'white', borderRadius: 8, border: `1px solid ${KIT.bord}`, cursor: 'crosshair' }}>
        {[28, 30, 32, 34, 36, 38].map(h => (
          <g key={h}><line x1={gx} y1={YH(h)} x2={W - dx} y2={YH(h)} stroke="#e2e8f0"/><text x={gx - 5} y={YH(h) + 4} fontSize="13" fill={KIT.txt2} textAnchor="end">{h}</text></g>
        ))}
        {Array.from({ length: Math.floor(duree / pasT) + 1 }, (_, k) => k * pasT).map(t => (
          <g key={t}>
            <line x1={X(t)} y1={8} x2={X(t)} y2={HH + gap + HQ + 4} stroke="#f1f5f9"/>
            <text x={X(t)} y={HH + gap + HQ + 20} fontSize="13" fill={KIT.txt2} textAnchor="middle">{t}</text>
          </g>
        ))}
        {[0, 25, 50, 75, 100, 150, 200].filter(q => q <= qMax).map(q => (
          <g key={`q${q}`}><line x1={gx} y1={YQ(q)} x2={W - dx} y2={YQ(q)} stroke="#e2e8f0"/><text x={gx - 5} y={YQ(q) + 4} fontSize="13" fill={KIT.txt2} textAnchor="end">{q}</text></g>
        ))}
        <rect x={gx} y={YH(H_TROP)} width={W - gx - dx} height={YH(H_FOND) - YH(H_TROP)} fill="#dbeafe" opacity="0.35"/>
        {regul === 'tor' ? <>
          <line x1={gx} y1={YH(hHaut)} x2={W - dx} y2={YH(hHaut)} stroke={COUL.seuil} strokeDasharray="5 4"/>
          <line x1={gx} y1={YH(hBas)} x2={W - dx} y2={YH(hBas)} stroke={COUL.seuil} strokeDasharray="5 4"/>
        </> : <line x1={gx} y1={YH(consigne)} x2={W - dx} y2={YH(consigne)} stroke={COUL.consigne} strokeDasharray="5 4"/>}
        <path d={chemin(q => q.H, YH)} fill="none" stroke={COUL.eau} strokeWidth="2.2"/>
        <path d={chemin(q => q.Qp, YQ)} fill="none" stroke={COUL.puisage} strokeWidth="1.8" strokeDasharray={profil === 'constant' ? '6 4' : 'none'}/>
        <path d={chemin(q => q.Qpompe, YQ)} fill="none" stroke={COUL.pompe} strokeWidth="2.2"/>
        <line x1={gx} y1={HH} x2={W - dx} y2={HH} stroke={KIT.txt}/><line x1={gx} y1={8} x2={gx} y2={HH} stroke={KIT.txt}/>
        <line x1={gx} y1={HH + gap + HQ + 4} x2={W - dx} y2={HH + gap + HQ + 4} stroke={KIT.txt}/><line x1={gx} y1={HH + gap} x2={gx} y2={HH + gap + HQ + 4} stroke={KIT.txt}/>
        <text x={13} y={HH / 2} fontSize="13.5" fontWeight="700" fill={COUL.eau} transform={`rotate(-90 13 ${HH / 2})`} textAnchor="middle">H (m)</text>
        <text x={13} y={HH + gap + HQ / 2} fontSize="13.5" fontWeight="700" fill={COUL.pompe} transform={`rotate(-90 13 ${HH + gap + HQ / 2})`} textAnchor="middle">débits (m³/h)</text>
        <text x={(gx + W - dx) / 2} y={HH + gap + HQ + 38} fontSize="13" fontWeight="700" fill={KIT.txt} textAnchor="middle">temps t (h)</text>
        <g transform={`translate(${W - dx - 170} ${HH + gap + 14})`}>
          <rect x="-6" y="-15" width="172" height="22" rx="4" fill="white" opacity="0.85"/>
          <line x1="0" y1="-4" x2="16" y2="-4" stroke={COUL.pompe} strokeWidth="2.2"/><text x="20" y="0" fontSize="13" fill={KIT.txt}>pompe</text>
          <line x1="80" y1="-4" x2="96" y2="-4" stroke={COUL.puisage} strokeWidth="2"/><text x="100" y="0" fontSize="13" fill={KIT.txt}>puisage</text>
        </g>
        <line x1={X(tAff)} y1={8} x2={X(tAff)} y2={HH + gap + HQ + 4} stroke="#f59e0b" strokeWidth="1.5"/>
        {survol && <line x1={X(survol.t)} y1={8} x2={X(survol.t)} y2={HH + gap + HQ + 4} stroke={KIT.txt} strokeDasharray="3 3"/>}
      </svg>
      <div style={{ fontSize: 13, color: KIT.txt, marginTop: 4, minHeight: 20, fontFamily: 'monospace' }}>
        {survol ? `t = ${fmt(survol.t, 1)} h   H = ${fmt(survol.H, 2)} m   pompe = ${fmt(survol.Qpompe, 1)} m³/h   puisage = ${fmt(survol.Qp, 1)} m³/h`
          : 'Survolez les courbes pour lire les valeurs.'}
      </div>
    </div>
  );

  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Bilan de matière</strong> sur le réservoir : S · dH/dt = Q<sub>pompe</sub> − Q<sub>puisage</sub>, avec une section S = 720 m², entre le fond (30 m) et le trop-plein (36 m).</li>
      <li><strong>Pompe idéale</strong> : son débit est proportionnel à la commande Y (0 à 100 %), sans retard ni inertie.</li>
      <li><strong>Consommation</strong> : 150 L par jour et par habitant (valeur moyenne en France, 2020) ; constante, sauf dans les profils « journée type » et « incendie ».</li>
      <li><strong>Mesure du niveau</strong> : sans retard, sauf si l’on règle un retard de mesure ; pas de bruit de mesure.</li>
      <li><strong>Régulateurs P et PI</strong> : correcteurs idéaux, avec protection contre l’emballement de l’intégrale. Le calcul de la commande (Y = K<sub>p</sub> × écart) relève du formalisme de l’enseignement supérieur : le parcours reste qualitatif, l’exploration libre permet d’aller plus loin.</li>
      <li>Les durées sont données en heures et la simulation est calculée par pas de 0,05 h.</li>
    </ul>);
  // ════════════════ VOLETS ════════════════
  const commandes = (
    <>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
        <button onClick={() => { if (!lecture) setTCur(0); setLecture(l => !l); }} style={styleBouton(true, lecture ? '#d97706' : '#2563eb')}>
          {lecture ? <><Pic n="pause"/>Pause</> : <><Pic n="play"/>Rejouer dans le temps</>}</button>
        <button onClick={() => { setLecture(false); setTCur(null); }} style={styleBouton(false)}><Pic n="next"/>Voir la fin</button>
      </div>
      {rev.regul && (
        <div style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 13.5, color: KIT.txt2, fontWeight: 700, marginBottom: 4 }}>Type de régulation</div>
          <div style={{ display: 'flex', gap: 5 }}>
            {[['tor', 'Tout-ou-rien'], ['p', 'P'], ['pi', 'PI']].map(([k, n]) =>
              <button key={k} onClick={() => setRegul(k)} style={stylePetitBouton(regul === k, '#7c3aed')}>{n}</button>)}
          </div>
        </div>
      )}
      {rev.seuils && regul === 'tor' && <>
        <Curseur nom="Seuil haut" valeur={hHaut} onChange={v => setHHaut(Math.max(v, hBas + 0.5))} min={28} max={38} pas={0.5} unite="m" decimales={1} couleur={COUL.seuil}/>
        <Curseur nom="Seuil bas" valeur={hBas} onChange={v => setHBas(Math.min(v, hHaut - 0.5))} min={26} max={36} pas={0.5} unite="m" decimales={1} couleur={COUL.seuil}/>
      </>}
      {rev.regul && regul !== 'tor' && <Curseur nom="Consigne" valeur={consigne} onChange={setConsigne} min={30} max={36} pas={0.5} unite="m" decimales={1} couleur={COUL.consigne}/>}
      {rev.kp && regul !== 'tor' && <Curseur nom="Gain proportionnel Kp" valeur={Kp} onChange={setKp} min={2} max={200} pas={1} unite="%/m" couleur="#7c3aed"/>}
      {rev.ti && regul === 'pi' && <Curseur nom="Temps intégral Ti" valeur={Ti} onChange={setTi} min={2} max={300} pas={1} unite="h" couleur="#7c3aed"/>}
      {rev.puisage && <Curseur nom="Débit de puisage (moyen)" valeur={Qp} onChange={setQp} min={0} max={95} pas={1} unite="m³/h" couleur={COUL.puisage}/>}
      {!enGuide && <div style={{ marginTop: 6 }}><Section titre={`Réglages avancés · pompe ${Qmax} m³/h · ${NOMS_PROFIL[profil]} · retard ${fmt(retard, 1)} h · ${duree} h`} ouvert={!!ouverts.avance} onBascule={() => setOuverts(o => ({ ...o, avance: !o.avance }))}>
        <Curseur nom="Débit maximal de la pompe" valeur={Qmax} onChange={setQmax} min={50} max={200} pas={5} unite="m³/h" couleur={COUL.pompe}/>
        <Menu nom="Consommation des abonnés" valeur={profil} onChange={setProfil} options={Object.entries(NOMS_PROFIL)} aide="Constante, ou variable au fil de la journée, ou avec un pic exceptionnel."/>
        <Curseur nom="Niveau initial du réservoir" valeur={hInit} onChange={setHInit} min={30} max={36} pas={0.5} unite="m" decimales={1} couleur={COUL.eau}/>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 8 }}>
          <button onClick={() => setHInit(30)} style={stylePetitBouton(hInit === 30, COUL.eau)}>partir du réservoir vide</button>
          <button onClick={() => setHInit(H0)} style={stylePetitBouton(hInit === H0, COUL.eau)}>33 m (par défaut)</button>
        </div>
        <Curseur nom="Retard de la mesure" valeur={retard} onChange={setRetard} min={0} max={8} pas={0.5} unite="h" decimales={1} couleur="#334155"/>
        <Menu nom="Durée simulée" valeur={String(duree)} onChange={v => { setDuree(Number(v)); setTCur(null); }} options={[['200', '200 h'], ['500', '500 h'], ['1000', '1000 h']]}/>
      </Section></div>}
      {enGuide && !rev.seuils && <div style={{ fontSize: 13, color: KIT.txt2 }}>Les réglages apparaîtront au fil du parcours.</div>}
    </>
  );
  const mesures = (
    <>
      <LigneMesure nom={`Hauteur d'eau à t = ${fmt(tAff, 0)} h`} valeur={`${fmt(Hc, 2)} m`} couleur={COUL.eau}/>
      {regul === 'tor' && rev.mesuresTor && <>
        <LigneMesure nom="Démarrages de la pompe" valeur={`${sim.demarrages} en ${duree} h`} couleur={COUL.pompe}/>
        <LigneMesure nom="Durée d'un cycle" valeur={sim.periode ? `${fmt(sim.periode, 0)} h` : '—'} couleur={COUL.pompe}/>
        {!enGuide && <LigneMesure nom="Taux d'utilisation de la pompe" valeur={sim.utilisation != null ? `${fmt(sim.utilisation * 100, 1)} %` : '—'} couleur={COUL.pompe}/>}
      </>}
      {regul !== 'tor' && <>
        <LigneMesure nom="Niveau moyen sur les dernières 24 h" valeur={`${fmt(sim.Hfin, 2)} m`} couleur={COUL.eau}/>
        {!enGuide && <LigneMesure nom="Écart consigne − niveau final" valeur={`${fmt(consigne - sim.Hfin, 2)} m`} couleur={COUL.consigne}/>}
        {!enGuide && <LigneMesure nom="Écart maximal après 72 h" valeur={sim.ecartMax != null ? `${fmt(sim.ecartMax, 2)} m` : '—'} couleur={COUL.consigne}/>}
      </>}
      {regul === 'p' && naviguer && (
        <div style={{ marginTop: 8, fontSize: 13.5, color: KIT.txt, lineHeight: 1.5 }}>
          Pourquoi le niveau ne rejoint-il pas la consigne ? Le <strong>point de fonctionnement</strong> l'explique à partir de ces mêmes réglages.
          <div style={{ marginTop: 4 }}>
            <button onClick={() => { ecrireTransfert({ consigne, Kp, Qmax, Qp }); naviguer(6); }} style={stylePetitBouton(true, '#e76f51')}><Pic n="target"/>Voir le point de fonctionnement</button>
          </div>
        </div>
      )}
      {sim.perdu > 20 && <LigneMesure nom="Eau perdue par débordement" valeur={`${fmt(sim.perdu, 0)} m³`} couleur="#b91c1c"/>}
      {sim.penurie > 1 && <LigneMesure nom="Durée où le réservoir est vide" valeur={`${fmt(sim.penurie, 1)} h`} couleur="#b91c1c"/>}
    </>
  );

  // ════════════════ DÉFI ════════════════
  function nouveauDefi(type) {
    setLecture(false); setTCur(null);
    if (type === 'ville') {
      const hab = Math.round((3000 + Math.random() * 12000) / 100) * 100;
      const Qm = [100, 120, 150][Math.floor(Math.random() * 3)];   // la pompe change d'un tirage à l'autre : débit de puisage et taux d'utilisation ne sont plus égaux
      setDefi({ type, hab, Qm, reps: {}, verifie: false, solution: false });
      setRegul('tor'); setProfil('constant'); setQmax(Qm); setHBas(31); setHHaut(33); setQp(20); setRetard(0); setDuree(1000); setHInit(H0);
    } else {
      const moy = Math.round(30 + Math.random() * 30);
      setDefi({ type, moy, valide: null });
      setRegul('pi'); setProfil('journee'); setQp(moy); setQmax(100); setConsigne(33); setKp(5); setTi(200); setRetard(1); setDuree(500); setHInit(H0);
    }
  }
  const qVille = defi && defi.type === 'ville' ? defi.hab * CONSO / 1000 / 24 : null;
  const questionsVille = defi && defi.type === 'ville' ? [
    { id: 'v', q: `Consommation journalière de ${defi.hab.toLocaleString('fr-FR')} habitants`, unite: 'm³', vrai: defi.hab * CONSO / 1000 },
    { id: 'q', q: 'Débit de puisage moyen', unite: 'm³/h', vrai: qVille },
    { id: 'u', q: `Taux d’utilisation de la pompe (débit maximal ${defi.Qm} m³/h)`, unite: '%', vrai: qVille / defi.Qm * 100 },
  ] : [];
  const volJ = defi && defi.type === 'ville' ? defi.hab * CONSO / 1000 : 0;
  const piegesVille = q => ({
    v: [[defi.hab * CONSO, 'Convertissez les litres en m³ : 1 m³ = 1000 L.']],
    q: [[volJ, 'C’est le volume de la journée entière : divisez-le par 24 h pour obtenir un débit en m³/h.'], [defi.hab * CONSO / 24, 'Convertissez les litres en m³ : 1 m³ = 1000 L.']],
    u: [[qVille, 'C’est le débit de puisage en m³/h. Pour le taux d’utilisation, divisez-le par le débit maximal de la pompe, puis multipliez par 100.'], [100 - qVille / defi.Qm * 100, 'C’est la part du temps où la pompe est à l’arrêt. Le taux d’utilisation est la part du temps où elle tourne.'], [qVille / defi.Qm, 'Donnez le taux en pourcentage : multipliez la fraction par 100.']],
  }[q.id] || []);
  const retourVille = (q, rep) => {
    const x = lireNombre(rep);
    if (!isFinite(x)) return 'Écrivez un nombre (la virgule est acceptée).';
    const p = piegesVille(q).find(([v]) => isFinite(v) && proche(x, v, 0.03));
    return p ? p[1] : `Votre valeur est trop ${x < q.vrai ? 'petite' : 'grande'}. Refaites le calcul avec ${defi.hab.toLocaleString('fr-FR')} habitants, 150 L par jour et par habitant, et vérifiez l’unité.`;
  };
  const detailVille = defi && defi.type === 'ville' ? [
    `Volume par jour : ${defi.hab.toLocaleString('fr-FR')} × 150 L = ${fmt(defi.hab * 150, 0)} L = ${fmt(volJ, 1)} m³ (1 m³ = 1000 L).`,
    `Débit de puisage : frac(${fmt(volJ, 1)} m³|24 h) = ${fmt(qVille, 1)} m³/h.`,
    `Taux d’utilisation : frac(${fmt(qVille, 1)} × 100|${defi.Qm}) = ${fmt(qVille / defi.Qm * 100, 1)} % (la pompe tourne cette part du temps pour compenser le puisage).`,
  ] : [];
  const justeV = q => { const x = lireNombre(defi.reps[q.id]); return isFinite(x) && proche(x, q.vrai, 0.03); };
  const voletDefi = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button onClick={() => nouveauDefi('ville')} style={styleBouton(defi?.type === 'ville', '#0ea5e9')}><Pic n="city"/> Une nouvelle ville (TOR)</button>
        <button onClick={() => nouveauDefi('pi')} style={styleBouton(defi?.type === 'pi', '#0ea5e9')}>🎛️ Régler le PI</button>
      </div>
      {!defi && <div style={{ fontSize: 14, color: KIT.txt2 }}>Choisissez un défi.</div>}
      {defi && defi.type === 'ville' && <>
        <div style={{ fontSize: 15, color: KIT.txt, lineHeight: 1.6 }}>
          Le château d'eau alimente maintenant une ville de <strong>{defi.hab.toLocaleString('fr-FR')} habitants</strong> (150 L par jour et
          par personne, consommation constante), et la pompe fournit au plus <strong>{defi.Qm} m³/h</strong>. Faites les calculs, puis regardez la simulation pour vérifier vos résultats.
        </div>
        {questionsVille.map((q, k) => {
          const ok = defi.verifie && justeV(q);
          return (
            <div key={q.id} style={{ borderLeft: `3px solid ${defi.verifie ? (ok ? '#16a34a' : '#dc2626') : KIT.bord}`, paddingLeft: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>{k + 1}. {avecIndices(q.q)}</div>
              {INDICE_Q[q.id] && <IndiceDefi cache={defi.verifie && ok}>{INDICE_Q[q.id]}</IndiceDefi>}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input value={defi.reps[q.id] || ''} placeholder="?" aria-label={`Réponse ${k + 1}`}
                  onChange={x => { const v = x.target.value; setDefi(d => ({ ...d, verifie: false, reps: { ...d.reps, [q.id]: v } })); }}
                  style={{ fontSize: 14, padding: '4px 8px', border: `1.5px solid ${KIT.bord}`, borderRadius: 6, width: 120 }}/>
                <span style={{ fontSize: 13, color: KIT.txt2 }}>{q.unite}</span>
                {defi.verifie && <span>{ok ? <><Pic n="ok"/></> : <><Pic n="ko"/></>}</span>}
              </div>
              {defi.verifie && !ok && <div style={{ fontSize: 13, color: '#9a3412', marginTop: 3, lineHeight: 1.45 }}>{retourVille(q, defi.reps[q.id] || '')}</div>}
            </div>
          );
        })}
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => { noterDefi(questionsVille.every(justeV)); setDefi(d => ({ ...d, verifie: true })); }} style={styleBouton(true, '#16a34a')}>✓ Vérifier</button>
          <VoirSolution visible={!questionsVille.every(justeV) && !defi.solution} onClick={() => { noterVue(); setDefi(d => ({ ...d, solution: true })); }}/>
        </div>
        {defi.solution && <BoiteSolution>{detailVille.map((l, i) => <div key={i}>{avecIndices(l)}</div>)}<div style={{ marginTop: 4, color: KIT.txt2 }}>Hypothèse : consommation de 150 L par jour et par habitant, constante sur la journée.</div></BoiteSolution>}
      </>}
      {defi && defi.type === 'pi' && <>
        <div style={{ fontSize: 15, color: KIT.txt, lineHeight: 1.6 }}>
          La pompe est maintenant à vitesse variable, régulée en <strong>PI</strong>. La consommation suit une <strong>journée type</strong>
          (pics le matin et le soir, {defi.moy} m³/h en moyenne) et la mesure du niveau a <strong>1 h de retard</strong>.
          Mission : après les 72 premières heures, garder le niveau le plus près possible de la consigne (33 m), sans débordement
          ni pénurie. Réglez K<sub>p</sub> et T<sub>i</sub>, puis validez. <Pic n="medal"/>écart maximal sous 0,5 m · <Pic n="medal"/>sous 0,3 m · <Pic n="medal"/>sous 0,2 m.
        </div>
        <IndiceDefi cache={!!(defi.valide && defi.valide.medaille)}>Augmentez K<sub>p</sub> pour réduire l’écart, puis diminuez T<sub>i</sub> pour que l’écart statique disparaisse plus vite, sans faire osciller le niveau.</IndiceDefi>
        <div><button onClick={() => {
          const sain = sim.perdu <= 20 && sim.penurie <= 1, e = sim.ecartMax;
          const medaille = !sain || e == null ? null : e <= 0.2 ? <><Pic n="medal"/>or</> : e <= 0.3 ? <><Pic n="medal"/>argent</> : e <= 0.5 ? <><Pic n="medal"/>bronze</> : null;
          noterDefi(!!medaille);
          setDefi(d => ({ ...d, valide: { ecart: e, sain, medaille, meilleure: d.valide && d.valide.ecart != null ? Math.min(d.valide.meilleure ?? 9, e) : e } }));
        }} style={styleBouton(true, '#16a34a')}>✓ Valider mon réglage</button></div>
        {defi.valide && <div style={{ fontSize: 14.5, fontWeight: 700, color: defi.valide.medaille ? '#15803d' : '#b91c1c', lineHeight: 1.5 }}>
          {!defi.valide.sain ? <><Pic n="ko"/>Le réservoir déborde ou se vide : ce réglage n’est pas acceptable.</>
            : defi.valide.medaille ? <><Pic n="ok"/>Médaille {defi.valide.medaille} : écart maximal de {fmt(defi.valide.ecart, 2)} m.{defi.valide.medaille.includes('or') ? <> Bravo ! <Pic n="party"/></> : ' Pouvez-vous faire mieux ?'}</>
              : <><Pic n="ko"/>Écart maximal de {fmt(defi.valide.ecart, 2)} m : c’est trop. Essayez d’augmenter Kp, ou de réduire Ti… sans faire osciller.</>}
          {defi.valide.meilleure != null && <div style={{ fontSize: 13, fontWeight: 400, color: KIT.txt2 }}>Votre meilleur écart sur ce défi : {fmt(defi.valide.meilleure, 2)} m</div>}
        </div>}
      </>}
    </div>
  );

  // ════════════════ MISE EN PAGE ════════════════
  function changerMode(m) {
    setMode(m);
    if (m === 'defi' && !defi) nouveauDefi('ville');
    if (m === 'guide') { setProfil('constant'); setQmax(100); setRetard(0); setDuree(1000); setHInit(H0); }
  }
  // Ouverture directe en mode défi (mission d'un escape game) : le défi doit être tiré comme au clic sur l'onglet « Défi »
  useEffect(() => { if (mode === 'defi' && !defi) changerMode('defi'); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const finParcours = (
    <span style={{ display: 'flex', gap: 6 }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, '#0ea5e9')}><Pic n="target"/>Défi</button>
    </span>
  );
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .rn-schema.seul { grid-template-columns: minmax(170px, 260px); justify-content: center; }
        .rn-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 2fr) minmax(300px, 1fr); }
        .rn-schema { display: grid; gap: 10px; grid-template-columns: minmax(170px, 230px) minmax(0, 1fr); align-items: start; }
        .rn-l2 { display: grid; gap: 12px; align-items: start; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
        @media (max-width: 900px) { .rn-l1 { grid-template-columns: minmax(0, 1fr); } }
        @media (max-width: 560px) { .rn-schema { grid-template-columns: minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt }}>Régulation du niveau d'un château d'eau · TOR, P et PI</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div className="rn-l1">
        <div style={styleBoite}>
          <div className={`rn-schema${enGuide && !rev.courbes ? ' seul' : ''}`}>
            <div>{schema}</div>
            {(!enGuide || rev.courbes) && <div>{courbes}</div>}
          </div>
          <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 6, lineHeight: 1.5 }}>
            {enGuide ? <>L'élément encadré en orange est celui dont parle l'étape en cours.{rev.courbes && <> La bande bleue des courbes représente le réservoir (de 30 à 36 m).</>}</>
              : <>La bande bleue des courbes représente le réservoir (de 30 à 36 m). Le trait orange vertical indique l'instant affiché sur le schéma.</>}
          </div>
        </div>
        {enGuide ? <CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/>
          : mode === 'defi' ? <div style={styleBoite}><>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.principal`} etat={suiviDefi} /></></div>
            : <div style={styleBoite}>
              <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>À essayer</div>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
                <li>En TOR, rapprochez les seuils : que deviennent le nombre de démarrages et le taux d'utilisation ?</li>
                <li>Passez en « journée type » : le TOR suit-il encore ? Et un PI ?</li>
                <li>Déclenchez l'incendie : le réservoir tient-il le coup ?</li>
                <li>En P, réglez K<sub>p</sub> = 200 %/m avec un retard de mesure de 8 h : le niveau oscille sans se stabiliser.</li>
                <li>Partez du réservoir vide : combien de temps faut-il pour le remplir ?</li>
                <li>En PI, cherchez le T<sub>i</sub> le plus petit qui n'oscille pas trop.</li>
              </ul>
            </div>}
      </div>
      {(!enGuide || rev.courbes) && <div className="rn-l2">
        <Section titre="Commandes" ouvert={ouverts.commandes} onBascule={() => setOuverts(o => ({ ...o, commandes: !o.commandes }))}>{commandes}</Section>
        <Section titre="Mesures" ouvert={ouverts.mesures} onBascule={() => setOuverts(o => ({ ...o, mesures: !o.mesures }))}>{mesures}</Section>
      </div>}
      {(!enGuide || etape >= ETAPES.length - 1) && <div style={{ ...styleBoite, marginTop: 12 }}><Section titre="Boucle de régulation du château d’eau" ouvert={!!ouverts.boucle} onBascule={() => setOuverts(o => ({ ...o, boucle: !o.boucle }))}>
        <BoucleRegulation noms={{ commande: 'commande Y', commande2: regul === 'tor' ? '(0 % ou 100 %)' : '(0 à 100 %)', reglante: 'grandeur réglante :', reglante2: 'débit de la pompe', reglee: 'grandeur réglée :', reglee2: 'hauteur d’eau H',
          mesure: 'mesure', mesure2: 'de H', perturbation: 'perturbation :', perturbation2: 'débit de puisage', actionneur2: '(pompe)', procede2: '(château d’eau)', capteur2: '(niveau)', regulateur2: regul === 'tor' ? '(tout ou rien)' : regul === 'p' ? '(P)' : '(PI)' }}/>
      </Section></div>}
      {(!enGuide || etape >= ETAPES.length - 1) && <div style={{ ...styleBoite, marginTop: 12 }}><Section titre="Hypothèses de travail" ouvert={hypoOuv} onBascule={() => setHypoOuv(o => !o)}>{hypotheses}</Section></div>}
    </div>
  );
}
