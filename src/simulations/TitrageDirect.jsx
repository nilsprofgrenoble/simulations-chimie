import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { nouveauDefiLugol } from "./tiragesAnciens";
import { useState, useEffect, useRef } from "react";
import { Formule, cardStyle, fmt, sci, lireNombre, proche, accepte, diagnostiquer, VoirCorrection, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, LigneMesure, Curseur, ORANGE_GUIDE, avecIndices, IndiceDefi, OngletExercices } from "../commun";
import { V_BURETTE, seuilVisible, couleurSolution, ContexteBanc, SchemaBurette, OutilTitrageGeneral } from "./titrageCommun";
import { Pic, AvecPicto } from "../Pictos";
import { M_I2, ETIQUETTE, modeleLugol, erlenLugol } from "./titrageDirectModele";
import { FichePrecis, FicheEquivalence, FicheRelation, FicheChaine, FicheConforme } from "./TitrageDirectFiches";

const SIM_ID = 2;
declarerDefis(SIM_ID, [['principal', 'Doser le diiode (concentration, masse)']]);

// « oui », « Oui. », « conforme », « oui, conforme » → oui ; « non », « non conforme », « pas conforme » → non
const lireVerdict = t => { const x = (t || '').trim().toLowerCase(); return /\bnon\b|\bpas\b/.test(x) ? 'non' : /\boui\b|conforme/.test(x) ? 'oui' : ''; };
const reussiTitrageDirect = d => {
  const cVrai = d.Vmes != null ? 0.05 * d.Vmes / 2 / 10 : d.t * 10 / M_I2, mVrai = cVrai * 0.1 * M_I2;
  const conf = d.type !== 'controle' || lireVerdict(d.reps.conf) === (Math.abs(d.t - 1) <= 0.05 ? 'oui' : 'non');
  return d.Vmes != null && accepte(lireNombre(d.reps.c || ''), d.reps.c || '', cVrai, 0.05) && accepte(lireNombre(d.reps.m || ''), d.reps.m || '', mVrai, 0.05) && conf;
};

// ====================================================
// TITRAGE DIRECT (1re spé PC) — TP « Titrage du diiode contenu dans le Lugol »
// Réaction de titrage : 2 S₂O₃²⁻ + I₂ → S₄O₆²⁻ + 2 I⁻ (rapide et totale), repérage colorimétrique de l'équivalence.
// Exploration : titrage pour toute réaction, et le banc du diiode par le thiosulfate.
// ====================================================

const INDICE_Q = {"c": "À l’équivalence : n(I₂) = frac(c_B × V_B,e|2), puis c_A = frac(n(I₂)|V_A), avec les volumes en litres.", "m": "Masse pour 100 mL = c_A × 0,100 L × M(I₂), avec M en g/mol.", "conf": "Compare la masse trouvée à celle annoncée sur le flacon : l’écart est-il inférieur à la tolérance de 5 % ?"};
export function Simulation2() {
  const [mode, setMode] = useState(() => modeOuverture('titrage-direct-guide-v1'));
  useSignalerMode(mode);
  const [suiviDefi, noterDefi] = useCompteurDefi();
  const [onglet, setOnglet] = useState('general');
  const [guide, setGuide] = useEtatPersistant('titrage-direct-guide-v1', { etape: 0, reps: {}, verifs: {}, reussies: {} });
  const [mes, setMes] = useEtatPersistant('titrage-direct-mesures-v1', { Vrapide: null, Ve: null });
  const [ouverts, setOuverts] = useState({ commandes: true, mesures: true, hypo: false });
  const [VB, setVB] = useState(0);
  const [ouvert, setOuvert] = useState(false);
  const [thiodene, setThiodene] = useState(false);
  const [declare, setDeclare] = useState(null);
  const [tExp, setTExp] = useState(ETIQUETTE), [VAExp, setVAExp] = useState(10), [cBExp, setCBExp] = useState(0.05);
  const [leg, setLeg] = useState({ l1: '', l2: '', l3: '', A: '', B: '', verif: false });
  const [sit, setSit] = useState({ verif: false });
  const [defi, setDefi] = useState(null);

  const enGuide = mode === 'guide', enDefi = mode === 'defi';
  const etape = guide.etape;
  const params = enGuide ? {} : enDefi && defi ? { t: defi.t } : { t: tExp, VA: VAExp, cB: cBExp };
  const mod = modeleLugol(params);
  const er = erlenLugol(mod, VB);
  const coul = couleurSolution(thiodene || er.cI2 > 6e-5 ? er.cI2 : 0, thiodene, mod.cA * 0.99);
  const seuilEcran = thiodene ? seuilVisible(true) : 6e-5;          // sans thiodène, la teinte jaune pâle disparaît vers 0,05 mmol/L
  const visible = er.cI2 > seuilEcran;

  // Écoulement de la burette (0,6 mL/s robinet ouvert)
  const refOuvert = useRef(ouvert); refOuvert.current = ouvert;
  useEffect(() => {
    if (!ouvert) return;
    let prec = performance.now(), id;
    const pas = now => {
      const dt = Math.min(0.1, (now - prec) / 1000); prec = now;
      setVB(v => { const nv = Math.min(V_BURETTE, v + 0.6 * dt); if (nv >= V_BURETTE) setOuvert(false); return nv; });
      if (refOuvert.current) id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [ouvert]);
  function verser(dv) { setOuvert(false); setVB(v => Math.min(V_BURETTE, Math.round((v + dv) * 100) / 100)); setDeclare(null); }
  function nouveauTitrage() { setOuvert(false); setVB(0); setThiodene(false); setDeclare(null); }
  useEffect(() => { nouveauTitrage(); }, [mode, params.t, params.VA, params.cB]);

  // ── Valeurs du TP ──
  const ref = modeleLugol({});
  const Ve = mes.Ve ?? ref.Veq;                       // le volume mesuré par l'élève sert dans les calculs
  const nThioE = ref.cB * Ve / 1000, nI2E = nThioE / 2, cAE = nI2E / (ref.VA / 1000), mE = cAE * 0.100 * M_I2;

  // ════════════════ PARCOURS GUIDÉ ════════════════
  const ETAPES = [
    { id: 'contexte', titre: 'Le Lugol', focus: [],
      texte: <>Le Lugol est un antiseptique qui contient du diiode I₂. Son étiquette indique <strong>1,00 g de diiode pour 100 mL</strong>.
        Pour le vérifier, on fait un <strong>titrage direct</strong> : on fait réagir le diiode avec des ions thiosulfate de concentration
        connue, jusqu'à ce que tout le diiode ait réagi.
        <div style={{ textAlign: 'center', fontFamily: 'Georgia, serif', fontSize: 17, margin: '6px 0' }}>2 S₂O₃²⁻ + I₂ → S₄O₆²⁻ + 2 I⁻</div>
        Cette réaction est rapide et totale. Seul le diiode est coloré (rouge à jaune selon sa concentration).</>, tache: null },
    { id: 'burette', titre: 'Qui va où ?', focus: ['burette', 'erlen'],
      texte: <>On connaît précisément la concentration du thiosulfate (c<sub>B</sub> = 0,0500 mol/L) ; on cherche celle du diiode du Lugol.</>,
      tache: { type: 'qcm', q: 'Quelle solution met-on dans la burette ?', options: ['Le thiosulfate : c’est la solution titrante', 'Le Lugol : c’est lui qu’on doit verser goutte à goutte', 'Peu importe : les deux jouent le même rôle'], bonne: 0,
        expl: 'La solution titrée (le Lugol) est prélevée à la pipette jaugée et placée dans l’erlenmeyer : V_A = 10,0 mL.', indice: "La burette contient la solution de concentration connue, versée peu à peu dans l’erlenmeyer qui contient la solution dont on cherche la concentration." } },
    { id: 'schema', titre: 'Le schéma du titrage', focus: ['burette', 'erlen', 'agitateur'],
      texte: <>Légendez le montage (repères 1, 2 et 3) et indiquez le contenu de la burette et de l'erlenmeyer, dans le cadre « Légendes » sous le schéma.</>,
      tache: { type: 'action', ok: leg.verif && legOk(leg), consigne: leg.verif && legOk(leg) ? null : 'Choisissez toutes les légendes, puis vérifiez.' } },
    { id: 'rapide', titre: 'Un titrage rapide', focus: ['burette', 'erlen'],
      retenirTitre: 'À RETENIR : LE MONTAGE DU TITRAGE DIRECT',
      retenir: <>
        <svg viewBox="0 0 360 190" role="img" aria-label="Montage d’un titrage direct : la burette graduée contient la solution titrante de thiosulfate de sodium, de concentration c B connue ; l’erlenmeyer contient la solution titrée, un volume V A de Lugol, avec un barreau aimanté posé sur un agitateur magnétique" style={{ width: '100%', maxWidth: 360, height: 'auto', display: 'block', margin: '0 auto 6px' }}>
          <rect x="40" y="6" width="14" height="86" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2" /><rect x="40" y="6" width="14" height="30" fill="#bae6fd" />
          <line x1="47" y1="92" x2="47" y2="108" stroke="#0369a1" strokeWidth="2" /><circle cx="47" cy="100" r="4" fill="#0369a1" />
          <path d="M47 112 L47 124" stroke="#0369a1" strokeWidth="2" strokeDasharray="2 3" />
          <path d="M26 128 L34 164 L60 164 L68 128 Z" fill="#fde68a" stroke="#334155" strokeWidth="2" /><line x1="22" y1="128" x2="72" y2="128" stroke="#334155" strokeWidth="2" />
          <rect x="18" y="168" width="58" height="12" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" /><rect x="39" y="158" width="16" height="5" rx="2" fill="#475569" />
          <text x="68" y="24" fontSize="16" fontWeight="700" fill="#0369a1">burette graduée</text>
          <text x="68" y="40" fontSize="15.5" fill="#334155">solution <tspan fontWeight="700">titrante</tspan> : thiosulfate S₂O₃²⁻</text>
          <text x="68" y="55" fontSize="15.5" fill="#334155">concentration c<tspan fontSize="12" dy="3">B</tspan><tspan dy="-3"> connue</tspan></text>
          <text x="80" y="140" fontSize="16" fontWeight="700" fill="#b45309">erlenmeyer</text>
          <text x="80" y="156" fontSize="15.5" fill="#334155">solution <tspan fontWeight="700">titrée</tspan> : Lugol (I₂)</text>
          <text x="80" y="171" fontSize="15.5" fill="#334155">volume V<tspan fontSize="12" dy="3">A</tspan><tspan dy="-3"> prélevé à la pipette jaugée</tspan></text>
        </svg>
        <Formule><mtext>2 S₂O₃²⁻</mtext><mo>+</mo><mtext>I₂</mtext><mo>→</mo><mtext>S₄O₆²⁻</mtext><mo>+</mo><mtext>2 I⁻</mtext></Formule>
        <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.6 }}>
          <li><strong>Titrage direct</strong> : une réaction <strong>rapide</strong>, <strong>totale</strong> et <strong>unique</strong> entre la solution titrante (burette, concentration connue) et l’espèce à doser (erlenmeyer).</li>
          <li>Un premier titrage <strong>rapide</strong> donne une valeur approchée de V<sub>B,e</sub> ; on le refait <strong>goutte à goutte</strong> (1 goutte ≈ 0,05 mL, soit une demi-graduation) autour de cette valeur.</li>
        </ul>
      </>,
      texte: <>Les commandes sont apparues. Versez le thiosulfate assez vite (robinet ouvert), et arrêtez dès que la solution est
        <strong> pratiquement incolore</strong>. Cliquez alors sur « La solution est décolorée ». Ce premier essai donne une valeur approchée.</>,
      tache: { type: 'action', ok: mes.Vrapide != null, consigne: mes.Vrapide != null ? `✅ V_B,e ≈ ${fmt(mes.Vrapide, 1)} mL` : `Versé : ${fmt(VB, 2)} mL` } },
    { id: 'situations', titre: 'Avant, à et après l’équivalence', focus: ['erlen'],
      texte: <>Le tableau des trois situations est apparu sous le schéma. Pour chacune, indiquez la couleur, le réactif limitant et le
        réactif en excès.</>,
      tache: { type: 'action', ok: sit.verif && situationsOk(sit), consigne: sit.verif && situationsOk(sit) ? null : 'Remplissez le tableau, puis vérifiez.' } },
    { id: 'equiv', titre: 'L’équivalence', focus: [],
      texte: <>À l'équivalence, les deux réactifs sont limitants : il n'en reste plus aucun.</>,
      tache: { type: 'qcm', q: 'Qu’est-ce que l’équivalence ?', options: ['Le moment où la burette est vide, quelle que soit la quantité versée', 'Le moment où tout le diiode a juste été consommé par le thiosulfate', 'Le moment où l’on a versé le même volume de thiosulfate que de Lugol'], bonne: 1,
        expl: 'À l’équivalence, les réactifs ont été introduits dans les proportions stœchiométriques.', indice: "À l’équivalence, les réactifs ont été introduits dans les proportions de l’équation de la réaction. Qu’est-ce qui vient juste de réagir complètement ?" } },
    { id: 'precis', titre: 'Un titrage précis', focus: ['burette', 'erlen'],
      retenirTitre: 'À RETENIR : L’INDICATEUR DE FIN DE RÉACTION',
      retenir: <FichePrecis/>,
      texte: <>Nouveau titrage. Versez rapidement jusqu'à environ <strong>{mes.Vrapide != null ? `${fmt(Math.max(0, mes.Vrapide - 1.5), 1)} mL` : 'V_B,e − 1,5 mL'}</strong>,
        puis ajoutez le <strong>thiodène</strong> : il forme avec le diiode un composé bleu très foncé, qui disparaît brutalement à l'équivalence.
        Finissez <strong>goutte à goutte</strong> (1 goutte ≈ 0,05 mL, soit une demi-graduation), puis cliquez sur « C'est l'équivalence ! ».</>,
      tache: { type: 'action', ok: mes.Ve != null, consigne: mes.Ve != null ? `✅ V_B,e = ${fmt(mes.Ve, 2)} mL` : `Versé : ${fmt(VB, 2)} mL${thiodene ? ' ; thiodène ajouté' : ''}` } },
    { id: 'relation', titre: 'La relation à l’équivalence', focus: [],
      retenirTitre: 'À RETENIR : AVANT, À ET APRÈS L’ÉQUIVALENCE',
      retenir: <FicheEquivalence/>,
      texte: <>À l'équivalence, les quantités de matière sont liées par les coefficients de l'équation :
        <Formule><mfrac><mrow><msub><mi>n</mi><mtext>initial</mtext></msub><mo>(</mo><msub><mtext>I</mtext><mn>2</mn></msub><mo>)</mo></mrow><mn>1</mn></mfrac><mo>=</mo><mfrac><mrow><msub><mi>n</mi><mtext>versé,e</mtext></msub><mo>(</mo><mtext>S₂O₃²⁻</mtext><mo>)</mo></mrow><mn>2</mn></mfrac></Formule></>,
      tache: { type: 'qcm', q: 'Pourquoi divise-t-on n(S₂O₃²⁻) par 2 ?', options: ['Parce que la burette de 25 mL n’est remplie qu’à moitié', 'Parce que le thiosulfate est dilué lors du mélange', 'Il faut 2 ions thiosulfate pour 1 molécule de diiode'], bonne: 2, indice: "Regarde les coefficients de l’équation de titrage : combien d’ions S₂O₃²⁻ réagissent avec une molécule de I₂ ?" } },
    { id: 'nThio', titre: 'Le thiosulfate versé', focus: ['burette'],
      retenirTitre: 'À RETENIR : LA RELATION À L’ÉQUIVALENCE',
      retenir: <FicheRelation/>,
      texte: <>Avec votre mesure V<sub>B,e</sub> = {fmt(Ve, 2)} mL et c<sub>B</sub> = 0,0500 mol/L.</>,
      tache: { type: 'num', q: 'Quantité de thiosulfate versée à l’équivalence n_versé,e(S₂O₃²⁻)', unite: 'mol', vrai: nThioE, tol: 0.02,
        calcul: () => ['Formule : n_versé,e(S₂O₃²⁻) = c_B × V_B,e, avec V_B,e en litres (c_B = 0,0500 mol/L, supposée exacte).',
          `V_B,e = ${fmt(Ve, 2)} mL = ${fmt(Ve / 1000, 5)} L.`, `n_versé,e = 0,0500 × ${fmt(Ve / 1000, 5)} = ${sci(nThioE, 3)} mol.`],
        pieges: [[nThioE * 1000, 'Le volume doit être en litres.'], [ref.cB / (Ve / 1000), 'Formule à l’envers : une quantité de matière se calcule par n = c × V (et non c divisée par V).']], aide: 'Écriture scientifique acceptée : 4,5e-4 par exemple.', indice: "n = c × V, avec c la concentration de la solution titrante et V le volume versé à l’équivalence (en litres)." } },
    { id: 'nI2', titre: 'Le diiode titré', focus: ['erlen'],
      texte: <>On utilise la relation à l'équivalence, avec n<sub>versé,e</sub>(S₂O₃²⁻) = {sci(nThioE, 3)} mol.</>,
      tache: { type: 'num', q: 'Quantité de diiode n_initial(I₂) dans l’erlenmeyer', unite: 'mol', vrai: nI2E, tol: 0.02,
        calcul: () => ['Équation : 2 S₂O₃²⁻ + I₂ → S₄O₆²⁻ + 2 I⁻ (réaction rapide et totale). À l’équivalence, les réactifs sont dans les proportions stœchiométriques : frac(n_initial(I₂)|1) = frac(n_versé,e(S₂O₃²⁻)|2).',
          `n_initial(I₂) = frac(${sci(nThioE, 3)}|2) = ${sci(nI2E, 3)} mol.`],
        pieges: [[nThioE * 2, 'C’est n(S₂O₃²⁻) divisée par 2, et non multipliée par 2.'], [nThioE, 'Pensez au coefficient 2 devant S₂O₃²⁻.']], indice: "Utilise le rapport des coefficients de l’équation entre S₂O₃²⁻ et I₂ pour passer de la quantité de thiosulfate à celle de diiode." } },
    { id: 'cA', titre: 'La concentration du Lugol', focus: ['erlen'],
      texte: <>Les n<sub>initial</sub>(I₂) = {sci(nI2E, 3)} mol de diiode étaient contenus dans V<sub>A</sub> = 10,0 mL de Lugol.</>,
      tache: { type: 'num', q: 'Concentration en diiode c_A du Lugol', unite: 'mol/L', vrai: cAE, tol: 0.02,
        calcul: () => ['Formule : c_A = frac(n_initial(I₂)|V_A), avec V_A en litres (V_A = 10,0 mL, prélevé à la pipette jaugée, supposé exact).',
          'V_A = 10,0 mL = 0,0100 L.', `c_A = frac(${sci(nI2E, 3)}|0,0100) = ${sci(cAE, 3)} mol/L.`],
        pieges: [[cAE / 1000, 'Le volume doit être en litres : 10,0 mL = 0,0100 L.'], [0.0100 / nI2E, 'Formule à l’envers : c = frac(n|V) (la quantité de matière divisée par le volume).']], indice: "c_A = frac(n(I₂)|V_A), avec V_A le volume de Lugol dosé, en litres." } },
    { id: 'litteral', titre: 'Pour les plus à l’aise : en une seule formule', focus: [],
      texte: <>On peut regrouper les trois calculs précédents en une seule expression littérale.</>,
      tache: { type: 'qcm', q: 'Quelle expression donne c_A ?', options: ['c_A = frac(c_B × V_B,e|2 × V_A)', 'c_A = frac(2 × c_B × V_B,e|V_A)', 'c_A = frac(c_B × V_A|2 × V_B,e)'], bonne: 0, indice: "Exprime d’abord n(I₂) à partir de c_B, de V_B,e et du rapport des coefficients, puis divise par V_A." } },
    { id: 'masse', titre: 'Comparer à l’étiquette', focus: [],
      retenirTitre: 'À RETENIR : DE V_B,e À LA MASSE',
      retenir: <FicheChaine/>,
      texte: <>M(I₂) = 253,8 g/mol ; concentration du Lugol c<sub>A</sub> = {sci(cAE, 3)} mol/L.</>,
      tache: { type: 'num', q: 'Masse de diiode dans 100 mL de Lugol', unite: 'g', vrai: mE, tol: 0.02,
        calcul: () => ['On suppose la concentration c_A uniforme dans le flacon : 100 mL de Lugol contiennent n = c_A × V, avec V = 100 mL = 0,100 L.',
          `n(I₂) = ${sci(cAE, 3)} × 0,100 = ${sci(cAE * 0.1, 3)} mol.`, `m = n × M = ${sci(cAE * 0.1, 3)} × ${fmt(M_I2, 1)} = ${sci(mE, 3)} g.`],
        pieges: [[mE * 10, 'Dans 100 mL = 0,100 L, et non 1 L.'], [cAE * M_I2, 'C’est la masse dans 1 L : prenez 100 mL.'],
          [cAE * 0.1, 'Vous avez calculé la quantité de matière n (en mol). Pour la masse, multipliez par la masse molaire M = 253,8 g/mol.']], indice: "Quantité de diiode dans 100 mL : c_A × 0,100 L. Puis m = n × M, avec M la masse molaire du diiode." } },
    { id: 'conclusion', titre: 'L’étiquette est-elle juste ?', focus: [],
      texte: <>Vous trouvez {fmt(mE, 2)} g pour 100 mL, soit un écart de {fmt(Math.abs(mE - 1) * 100, 1)} % avec l'étiquette.</>,
      tache: { type: 'qcm', q: 'Que conclure ?', options: ['Le résultat est en accord avec l’étiquette, aux erreurs de mesure près', 'L’étiquette est fausse', 'On ne peut rien conclure'], bonne: Math.abs(mE - 1) <= 0.05 ? 0 : 1,
        expl: 'Un écart de quelques pourcents vient de la lecture de la burette (à une goutte près), de la pipette et de la concentration du thiosulfate.', indice: "Compare ta valeur à celle de l’étiquette en tenant compte des erreurs de mesure : l’écart est-il important ?" } },
    { id: 'bravo', titre: 'Bravo !', focus: [],
      retenirTitre: 'À RETENIR : LE RÉSULTAT EST-IL CONFORME ?',
      retenir: <FicheConforme/>,
      texte: <>Vous avez réalisé un titrage direct complet. En exploration libre, un onglet permet de simuler le titrage de n'importe
        quelle réaction, et l'exemple du Lugol propose tous les réglages. La simulation « Titrage en retour » montre une autre façon de
        doser : on titre l'excès d'un réactif.</>, tache: null },
  ];
  const idx = id => ETAPES.findIndex(e => e.id === id);
  const et = ETAPES[Math.min(etape, ETAPES.length - 1)];
  const hl = id => enGuide && et.focus.includes(id);
  const vu = id => !enGuide || etape >= idx(id);
  const passe = id => !enGuide || etape > idx(id);          // étape dépassée (toujours vrai hors parcours guidé)
  useEffect(() => { if (enGuide && (etape === idx('rapide') || etape === idx('precis'))) nouveauTitrage(); }, [etape, enGuide]);

  function decolore() {             // titrage rapide : il suffit d'avoir décoloré la solution
    setOuvert(false);
    if (visible) { setDeclare({ ok: false, msg: 'La solution est encore colorée : continuez à verser.' }); return; }
    setDeclare({ ok: true, msg: `Solution décolorée à ${fmt(VB, 1)} mL : c'est une valeur approchée (vous avez sans doute un peu dépassé).` });
    if (enGuide) setMes(x => ({ ...x, Vrapide: Math.round(VB * 10) / 10 }));
  }
  function declarer() {             // titrage précis : à deux gouttes près
    setOuvert(false);
    const ecart = VB - mod.Veq;
    const r = visible ? { ok: false, msg: 'Pas encore : il reste du diiode, la solution est encore colorée.' }
      : ecart > 0.12 ? { ok: false, msg: `Vous avez dépassé l’équivalence de ${fmt(ecart, 2)} mL. Recommencez, en finissant goutte à goutte.` }
        : enGuide && etape === idx('precis') && !thiodene ? { ok: false, msg: 'Pour un titrage précis, ajoutez le thiodène avant de finir goutte à goutte. Recommencez.' }
          : { ok: true, msg: `Équivalence repérée : V_B,e = ${fmt(VB, 2)} mL.` };
    setDeclare(r);
    if (r.ok && enGuide) setMes(x => ({ ...x, Ve: Math.round(VB * 100) / 100 }));
    if (r.ok && enDefi) setDefi(d => ({ ...d, Vmes: Math.round(VB * 100) / 100 }));
  }

  // ════════════════ LÉGENDES ET TABLEAU DES TROIS SITUATIONS ════════════════
  const bord = ok => ({ fontSize: 14, padding: '3px 5px', border: `1.5px solid ${ok === true ? '#16a34a' : ok === false ? '#dc2626' : KIT.bord}`, borderRadius: 5 });
  const BONNES_LEG = { l1: 'burette graduée', l2: 'erlenmeyer', l3: 'agitateur magnétique', A: 'lugol', B: 'thio' };
  const CHOIX_LEG = {
    l1: ['burette graduée', 'pipette jaugée', 'éprouvette graduée'], l2: ['erlenmeyer', 'bécher', 'fiole jaugée'], l3: ['agitateur magnétique', 'balance', 'plaque chauffante'],
    A: [['lugol', 'Lugol (I₂), V_A = 10,0 mL, c_A inconnue'], ['thio', 'thiosulfate (S₂O₃²⁻), c_B = 0,0500 mol/L']],
    B: [['thio', 'thiosulfate (S₂O₃²⁻), c_B = 0,0500 mol/L'], ['lugol', 'Lugol (I₂), V_A = 10,0 mL, c_A inconnue']],
  };
  const NOMS_LEG = { l1: 'Repère 1', l2: 'Repère 2', l3: 'Repère 3', A: 'Erlenmeyer (solution A)', B: 'Burette (solution B)' };
  const legendes = (
    <div>
      {Object.keys(CHOIX_LEG).map(k => (
        <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, fontSize: 14, color: KIT.txt, flexWrap: 'wrap' }}>
          <span style={{ minWidth: 150, fontWeight: 700 }}>{NOMS_LEG[k]}</span>
          <select value={leg[k]} aria-label={`Légende ${NOMS_LEG[k]}`} onChange={e => { const v = e.target.value; setLeg(x => ({ ...x, [k]: v, verif: false })); }}
            style={{ ...bord(leg.verif ? leg[k] === BONNES_LEG[k] : undefined), maxWidth: 300 }}>
            <option value="">?</option>
            {CHOIX_LEG[k].map(o => Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o} value={o}>{o}</option>)}
          </select>
        </label>
      ))}
      <button onClick={() => setLeg(x => ({ ...x, verif: true }))} style={stylePetitBouton(true, '#16a34a')}>Vérifier</button>
      {leg.verif && <span style={{ marginLeft: 8 }}>{legOk(leg) ? <><Pic n="ok"/>Schéma complété</> : <><Pic n="ko"/>Une légende est à revoir</>}</span>}
    </div>
  );
  const COLS = [['avant', <>V<sub>B</sub> &lt; V<sub>B,e</sub></>], ['a', <>V<sub>B</sub> = V<sub>B,e</sub>{mes.Vrapide != null ? ` ≈ ${fmt(mes.Vrapide, 1)} mL` : ''}</>], ['apres', <>V<sub>B</sub> &gt; V<sub>B,e</sub></>]];
  const LIGNES = [['couleur', 'Couleur dans l’erlenmeyer', ['jaune à rouge-orangé', 'incolore', 'bleue']],
    ['limitant', 'Réactif(s) limitant(s)', ['I₂', 'S₂O₃²⁻', 'les deux']], ['exces', 'Réactif en excès', ['I₂', 'S₂O₃²⁻', 'aucun']]];
  const cell = { padding: '5px 6px', border: `1px solid ${KIT.bord}`, textAlign: 'center', fontSize: 14 };
  const tableau = (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', background: 'white', width: '100%' }}>
        <thead><tr><th style={cell}/>{COLS.map(([k, t]) => <th key={k} style={cell}>{t}</th>)}</tr></thead>
        <tbody>
          {LIGNES.map(([l, nom, opts]) => (
            <tr key={l}><td style={{ ...cell, fontWeight: 700, textAlign: 'left' }}>{nom}</td>
              {COLS.map(([c]) => {
                const cle = `${l}-${c}`;
                return <td key={c} style={cell}>
                  <select value={sit[cle] || ''} aria-label={`${nom} ${c}`} onChange={e => { const v = e.target.value; setSit(x => ({ ...x, [cle]: v, verif: false })); }}
                    style={bord(sit.verif ? sit[cle] === BONNES_SIT[cle] : undefined)}>
                    <option value="">?</option>{opts.map(o => <option key={o} value={o}>{o}</option>)}
                  </select></td>;
              })}</tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 6 }}>
        <button onClick={() => setSit(x => ({ ...x, verif: true }))} style={stylePetitBouton(true, '#16a34a')}>Vérifier le tableau</button>
        {sit.verif && <span style={{ marginLeft: 8 }}>{situationsOk(sit) ? <><Pic n="ok"/>Tableau juste</> : <><Pic n="ko"/>Une case est à revoir</>}</span>}
      </div>
    </div>
  );

  // ════════════════ SCHÉMA, COMMANDES, MESURES ════════════════
  const schema = <SchemaBurette V2={VB} ouvert={ouvert} coul={coul} indicateur={thiodene ? 'avec thiodène' : null} hl={hl}
    etiquetteBurette={passe('schema') ? 'S₂O₃²⁻' : '?'}/>;   // en parcours, le contenu de la burette est l'objet des étapes « Qui va où ? » et « schéma »
  const commandes = (
    <>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
        <button onClick={() => { setDeclare(null); setOuvert(o => !o); }} style={styleBouton(true, ouvert ? '#dc2626' : '#16a34a')}>{ouvert ? <><Pic n="stop"/>Fermer le robinet</> : <><Pic n="play"/>Ouvrir le robinet</>}</button>
        <button onClick={() => verser(1)} style={styleBouton(false)}>+ 1 mL</button>
        <button onClick={() => verser(0.1)} style={styleBouton(false)}>+ 0,1 mL</button>
        <button onClick={() => verser(0.05)} style={styleBouton(false)}><Pic n="drop"/>1 goutte</button>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
        {enGuide && etape === idx('rapide')
          ? <button onClick={decolore} style={styleBouton(true, ORANGE_GUIDE)}><Pic n="target"/>La solution est décolorée</button>
          : <button onClick={declarer} style={styleBouton(true, ORANGE_GUIDE)}><Pic n="target"/>C'est l'équivalence !</button>}
        <button onClick={nouveauTitrage} style={styleBouton(false)}>↺ Nouveau titrage</button>
        {vu('precis') && <button onClick={() => setThiodene(a => !a)} style={styleBouton(thiodene, '#4338ca')}>{thiodene ? 'Thiodène ajouté' : <><Pic n="testtube"/>Ajouter le thiodène</>}</button>}
      </div>
      {declare && <div style={{ fontSize: 14, fontWeight: 700, color: declare.ok ? '#15803d' : '#b91c1c', lineHeight: 1.5 }}>{declare.ok ? <><Pic n="ok"/></> : <><Pic n="ko"/></>}{declare.msg}</div>}
      {mode === 'explore' && <div style={{ marginTop: 8 }}>
        <Curseur nom="Diiode du Lugol (masse pour 100 mL)" valeur={tExp} onChange={setTExp} min={0.2} max={2} pas={0.05} unite="g" decimales={2} couleur="#e63946"/>
        <Curseur nom="Volume de Lugol prélevé V_A" valeur={VAExp} onChange={setVAExp} min={2} max={20} pas={1} unite="mL" couleur="#e63946"/>
        <Curseur nom="Concentration du thiosulfate c_B" valeur={cBExp * 1000} onChange={v => setCBExp(v / 1000)} min={10} max={100} pas={5} unite="mmol/L" couleur="#e63946"/>
      </div>}
    </>
  );
  const mesures = (
    <>
      <LigneMesure nom="Volume versé (lu sur la burette)" valeur={vu('rapide') ? `${fmt(VB, 2)} mL` : '—'} couleur="#0284c7"/>
      {mode === 'explore' && <>
        <LigneMesure nom="Concentration du Lugol c_A" valeur={`${sci(mod.cA, 3)} mol/L`}/>
        <LigneMesure nom="n(I₂) initial dans l'erlenmeyer" valeur={`${sci(mod.nI2, 3)} mol`}/>
        <LigneMesure nom="n(I₂) restant" valeur={`${sci(er.nI2, 3)} mol`} couleur="#c2410c"/>
        <LigneMesure nom="n(S₂O₃²⁻) en excès" valeur={`${sci(er.nThio, 3)} mol`}/>
        <LigneMesure nom="Volume équivalent" valeur={`${fmt(mod.Veq, 2)} mL`}/>
        {mod.Veq > V_BURETTE && <div style={{ fontSize: 13, color: '#b91c1c', marginTop: 6 }}>Le volume équivalent dépasse la burette de 25 mL : prélevez moins de Lugol, ou prenez un thiosulfate plus concentré.</div>}
      </>}
    </>
  );

  // ════════════════ DÉFI ════════════════
  function nouveauDefi(type) { setDefi(nouveauDefiLugol(type)); }
  const voletDefi = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button onClick={() => nouveauDefi('autre')} style={styleBouton(defi?.type === 'autre', '#0ea5e9')}><Pic n="tag"/> Le Lugol d'un autre fabricant</button>
        <button onClick={() => nouveauDefi('controle')} style={styleBouton(defi?.type === 'controle', '#0ea5e9')}><Pic n="factory"/> Contrôle qualité</button>
      </div>
      {defi && <>
        <div style={{ fontSize: 14.5, color: KIT.txt, lineHeight: 1.55 }}>
          {defi.type === 'autre' ? 'Un autre fabricant ne donne pas la concentration de son Lugol.' : 'Un flacon annonce 1,00 g de diiode pour 100 mL. Le fabricant tolère un écart de 5 %.'}
          {' '}Même protocole que le TP : V<sub>A</sub> = 10,0 mL, thiosulfate à c<sub>B</sub> = 0,0500 mol/L. Titrez (le thiodène est disponible), puis calculez.
        </div>
        <div style={{ fontSize: 14, fontWeight: 700, color: defi.Vmes != null ? '#15803d' : KIT.txt2 }}>
          {defi.Vmes != null ? `Votre volume équivalent : ${fmt(defi.Vmes, 2)} mL` : 'Repérez d’abord l’équivalence avec les commandes de la burette.'}
        </div>
        {[{ id: 'c', q: 'Concentration en diiode c_A', unite: 'mol/L' }, { id: 'm', q: 'Masse de diiode pour 100 mL', unite: 'g' },
          ...(defi.type === 'controle' ? [{ id: 'conf', q: 'Le flacon est-il conforme ? (oui ou non)', unite: '' }] : [])].map((q, k) => {
          const cVrai = defi.Vmes != null ? 0.05 * defi.Vmes / 2 / 10 : defi.t * 10 / M_I2;
          const vrai = q.id === 'c' ? cVrai : cVrai * 0.1 * M_I2;
          const attenduConf = Math.abs(defi.t - 1) <= 0.05 ? 'oui' : 'non';
          const ok = q.id === 'conf' ? lireVerdict(defi.reps.conf) === attenduConf
            : accepte(lireNombre(defi.reps[q.id] || ''), defi.reps[q.id] || '', vrai, 0.05);
          const piegesQ = q.id === 'c' ? [[2 * cVrai, 'Vous avez oublié de diviser par 2 : 2 S₂O₃²⁻ réagissent avec 1 I₂, donc n(I₂) = n(S₂O₃²⁻) / 2.'], [cVrai / 2, 'Vous avez divisé deux fois par 2, ou multiplié n(S₂O₃²⁻) par 2 : n(I₂) = n(S₂O₃²⁻) / 2.'], [cVrai / 10, 'Vous avez divisé par 100 mL au lieu de 10,0 mL : c’est le volume V_A prélevé qui compte.'], [cVrai * 10, 'Vous avez divisé par 1 mL au lieu de 10,0 mL : c_A = n(I₂) / V_A, avec V_A = 10,0 mL.']]
            : q.id === 'm' ? [[vrai * 10, 'Vous avez pris 1 L au lieu de 100 mL : la masse demandée est celle de 100 mL de Lugol.'], [vrai / 2, 'M(I₂) vaut 253,8 g/mol : I₂ contient deux atomes d’iode (2 × 126,9).'], [vrai * 2, 'Vérifiez le facteur 2 : il est déjà pris en compte dans la concentration c_A.']] : [];
          const diag = q.id === 'conf' ? (lireVerdict(defi.reps.conf) === '' ? 'Répondez par « oui » ou « non ».' : 'Comparez la masse trouvée à celle de l’étiquette (1,00 g) : l’écart relatif doit être inférieur à 5 %.')
            : diagnostiquer(defi.reps[q.id] || '', vrai, { pieges: piegesQ, tol: 0.05 });
          return (
            <div key={q.id} style={{ borderLeft: `3px solid ${defi.verifie ? (ok ? '#16a34a' : '#dc2626') : KIT.bord}`, paddingLeft: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: KIT.txt, marginBottom: 4 }}>{k + 1}. {avecIndices(q.q)}</div>
              {INDICE_Q[q.id] && <IndiceDefi cache={defi.verifie && ok}>{INDICE_Q[q.id]}</IndiceDefi>}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input value={defi.reps[q.id] || ''} placeholder="?" aria-label={`Réponse ${k + 1}`} onChange={x => { const v = x.target.value; setDefi(d => ({ ...d, verifie: false, reps: { ...d.reps, [q.id]: v } })); }}
                  style={{ fontSize: 14, padding: '4px 8px', border: `1.5px solid ${KIT.bord}`, borderRadius: 6, width: 120 }}/>
                <span style={{ fontSize: 13, color: KIT.txt2 }}>{q.unite}</span>{defi.verifie && <span>{ok ? <><Pic n="ok"/></> : <><Pic n="ko"/></>}</span>}
              </div>
              {defi.verifie && !ok && <div style={{ fontSize: 13, color: '#b91c1c', marginTop: 3, lineHeight: 1.5 }}>{diag}
                <VoirCorrection>{q.id === 'conf'
                  ? <>La masse trouvée est m = {fmt(cVrai * 0.1 * M_I2, 3)} g pour 100 mL ; l’étiquette annonce 1,00 g, tolérance 5 % (de 0,95 g à 1,05 g). Le flacon est donc <b>{attenduConf === 'oui' ? 'conforme' : 'non conforme'}</b>.</>
                  : q.id === 'c'
                    ? <>n(S₂O₃²⁻) = c_B × V_B,e = 0,0500 × {fmt(defi.Vmes / 1000, 5)} = {sci(0.05 * defi.Vmes / 1000, 3)} mol ; n(I₂) = n(S₂O₃²⁻) / 2 = {sci(0.05 * defi.Vmes / 2000, 3)} mol ; c_A = n(I₂) / V_A = {sci(0.05 * defi.Vmes / 2000, 3)} / 0,0100 = <b>{sci(vrai, 3)} mol/L</b>.</>
                    : <>m = c_A × 0,100 L × M(I₂) = {sci(cVrai, 3)} × 0,100 × 253,8 = <b>{fmt(vrai, 3)} g</b>.</>}</VoirCorrection></div>}
            </div>
          );
        })}
        <div><button onClick={() => { noterDefi(reussiTitrageDirect(defi)); setDefi(d => ({ ...d, verifie: true })); }} disabled={defi.Vmes == null} style={{ ...styleBouton(defi.Vmes != null, '#16a34a'), opacity: defi.Vmes != null ? 1 : 0.5 }}>✓ Vérifier</button></div>
        {defi.verifie && <div style={{ fontSize: 13, color: KIT.txt2 }}>Valeur réelle : {fmt(defi.t, 2)} g pour 100 mL. Votre résultat dépend de la précision de votre lecture de V<sub>B,e</sub>.</div>}
      </>}
    </div>
  );

  const hypotheses = (
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
      <li><strong>Réaction de titrage</strong> : 2 S₂O₃²⁻ + I₂ → S₄O₆²⁻ + 2 I⁻ est <strong>rapide, totale et unique</strong>. Sans cela, le volume équivalent ne se repère pas nettement.</li>
      <li><strong>Données supposées exactes</strong> : c<sub>B</sub> (thiosulfate) et V<sub>A</sub> (pipette jaugée). En réalité elles ont une incertitude, qui s’ajoute à celle de la lecture de V<sub>B,e</sub>.</li>
      <li><strong>Lecture de la burette</strong> à une goutte près (≈ 0,05 mL) : c’est une source d’incertitude sur c<sub>A</sub> (≈ 0,3 % pour V<sub>B,e</sub> ≈ 16 mL), du même ordre que celles de c<sub>B</sub> et de V<sub>A</sub>.</li>
      <li><strong>Diiode et ions iodure</strong> : dans le Lugol, le diiode est dissous grâce aux ions iodure (ion triiodure I₃⁻) ; on le modélise par I₂. Solution aqueuse diluée, à température ambiante, milieu proche du neutre (le thiosulfate se décompose en milieu acide). L’ajout de titrant dilue le mélange mais ne change pas les quantités de matière : seule la relation à l’équivalence compte.</li>
      <li><strong>Lugol homogène</strong> : la concentration est la même dans toute la bouteille, donc dans les 10,0 mL prélevés comme dans les 100 mL de l’étiquette.</li>
      <li><strong>Seul le diiode est coloré</strong> ; le thiodène ne modifie pas la quantité de diiode qui réagit. Pas de perte de diiode par évaporation pendant le titrage.</li>
      <li><strong>Tolérance de 5 %</strong> : on juge la conformité à l’étiquette avec cette tolérance, qui englobe les erreurs de mesure habituelles.</li>
    </ul>
  );

  // ════════════════ MISE EN PAGE ════════════════
  function changerMode(m) { setMode(m); if (m === 'defi' && !defi) nouveauDefi('autre'); }
  const finParcours = (
    <span style={{ display: 'flex', gap: 6 }}>
      <button onClick={() => changerMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, '#0ea5e9')}><Pic n="target"/>Défi</button>
      <OngletExercices />
    </span>
  );
  const vueBanc = mode !== 'explore' || onglet === 'banc';
  return (
    <div style={{ ...cardStyle, textAlign: 'left' }}>
      <style>{`
        .td-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 2fr) minmax(300px, 1fr); }
        .td-l2 { display: grid; gap: 12px; align-items: start; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
        @media (max-width: 900px) { .td-l1 { grid-template-columns: minmax(0, 1fr); } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt }}>Titrage direct</h2>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button onClick={() => changerMode('guide')} style={styleBouton(mode === 'guide', ORANGE_GUIDE)}><Pic n="compass"/>Parcours guidé</button>
          <button onClick={() => changerMode('explore')} style={styleBouton(mode === 'explore', '#334155')}><Pic n="search"/>Exploration libre</button>
          <button onClick={() => changerMode('defi')} style={styleBouton(mode === 'defi', '#0ea5e9')}><Pic n="target"/>Défi</button>
          <OngletExercices />
        </div>
      </div>
      {mode === 'explore' && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          {[['general', '📋 Titrage pour toute réaction'], ['banc', '🧪 Exemple du dosage du diiode par le thiosulfate']].map(([k, n]) =>
            <button key={k} onClick={() => setOnglet(k)} style={stylePetitBouton(onglet === k, '#e63946')}><AvecPicto texte={n}/></button>)}
        </div>
      )}
      {mode === 'explore' && onglet === 'general' && <OutilTitrageGeneral/>}
      {vueBanc && <>
        <div className="td-l1">
          <div style={styleBoite}>
            <div style={{ fontWeight: 700, fontSize: 15, color: KIT.txt, marginBottom: 6 }}>Exemple : le dosage du diiode du Lugol par le thiosulfate</div>
            {schema}
            {/* l'équation support du titrage, toujours sous le schéma ; hors parcours, aussi le contenu de l'erlenmeyer et de la burette */}
            <ContexteBanc
              erlen={!enGuide && <>V<sub>A</sub> = {mode === 'explore' ? fmt(VAExp, 0) : '10,0'} mL de Lugol (diiode I₂, concentration c<sub>A</sub> à déterminer), avec un barreau aimanté.</>}
              burette={!enGuide && <>le thiosulfate de sodium (2 Na⁺ + S₂O₃²⁻), à c<sub>B</sub> = {mode === 'explore' ? fmt(cBExp, 4) : '0,0500'} mol/L.</>}
              equations={[['Réaction support du titrage (rapide, totale)', <>2 S₂O₃²⁻<sub>(aq)</sub> + I₂<sub>(aq)</sub> → S₄O₆²⁻<sub>(aq)</sub> + 2 I⁻<sub>(aq)</sub></>]]}/>
            <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 6, lineHeight: 1.5 }}>
              Le zoom permet de lire le volume versé au dixième de millilitre ; la burette est graduée tous les 0,1 mL ; une goutte (≈ 0,05 mL) vaut une demi-graduation.
            </div>
          </div>
          {enGuide ? <CarteParcours etapes={ETAPES} etat={guide} setEtat={setGuide} fin={finParcours}/>
            : enDefi ? <div style={styleBoite}><>{voletDefi}<SuiviDefi cle={`${SIM_ID}:defi.principal`} etat={suiviDefi} /></></div>
              : <div style={styleBoite}>
                <div style={{ fontWeight: 700, fontSize: 15, color: KIT.txt, marginBottom: 6 }}>À essayer</div>
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
                  <li>Titrez sans thiodène, puis avec : où voyez-vous le mieux l'équivalence ?</li>
                  <li>Doublez le volume de Lugol prélevé : que devient le volume équivalent ?</li>
                  <li>Quelle concentration de thiosulfate choisir pour que l'équivalence tombe vers 15 mL ?</li>
                </ul>
              </div>}
        </div>
        <div className="td-l2">
          {(!enGuide || vu('rapide')) && <div data-apparait={`${idx('rapide')} ${idx('precis')}`}>
            <Section titre="Commandes de la burette" ouvert={ouverts.commandes} onBascule={() => setOuverts(o => ({ ...o, commandes: !o.commandes }))}>
              {commandes}
            </Section>
          </div>}
          {(!enGuide || vu('rapide')) && <div data-apparait={`${idx('rapide')}`}><Section titre="Mesures" ouvert={ouverts.mesures} onBascule={() => setOuverts(o => ({ ...o, mesures: !o.mesures }))}>{mesures}</Section></div>}
          {(!enGuide || vu('bravo')) && <div style={{ gridColumn: '1 / -1' }}><Section titre="Hypothèses de travail" ouvert={ouverts.hypo} onBascule={() => setOuverts(o => ({ ...o, hypo: !o.hypo }))}>{hypotheses}</Section></div>}
          {enGuide && vu('schema') && etape <= idx('rapide') && <div style={styleBoite} data-apparait={`${idx('schema')}`}>
            <div style={{ fontWeight: 700, fontSize: 15, color: KIT.txt, marginBottom: 6 }}>Légendes du schéma</div>
            {legendes}
          </div>}
          {enGuide && vu('situations') && etape <= idx('equiv') && <div style={{ ...styleBoite, gridColumn: '1 / -1' }} data-apparait={`${idx('situations')}`}>
            <div style={{ fontWeight: 700, fontSize: 15, color: KIT.txt, marginBottom: 6 }}>Les trois situations</div>
            {tableau}
          </div>}
        </div>
      </>}
    </div>
  );
}

// ── Réponses attendues des légendes et du tableau des trois situations ──
const BONNES_SIT = {
  'couleur-avant': 'jaune à rouge-orangé', 'couleur-a': 'incolore', 'couleur-apres': 'incolore',
  'limitant-avant': 'S₂O₃²⁻', 'limitant-a': 'les deux', 'limitant-apres': 'I₂',
  'exces-avant': 'I₂', 'exces-a': 'aucun', 'exces-apres': 'S₂O₃²⁻',
};
function situationsOk(sit) { return Object.keys(BONNES_SIT).every(k => sit[k] === BONNES_SIT[k]); }
function legOk(leg) { return leg.l1 === 'burette graduée' && leg.l2 === 'erlenmeyer' && leg.l3 === 'agitateur magnétique' && leg.A === 'lugol' && leg.B === 'thio'; }
