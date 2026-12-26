import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { PariDirectProf } from '../PariDirect';
import { ACTIVITES, TYPES } from '../interactifListe';
import { lireSeanceInteractive, ecrireSeanceInteractive, oublierSeanceInteractive } from '../seanceInteractive';
import CatalogueInteractif, { Essai } from '../CatalogueInteractif';
import { TYPES as TYPES_INTERACTIFS, activitesDuChapitre } from '../interactifListe';
import { createPortal } from "react-dom";
import { KIT, styleBouton, stylePetitBouton, styleBoite } from "../commun";
import { useCarnet, nomAffiche } from "../carnetEleves";
import { Pic } from "../Pictos";
import { TexteDirect, CorrectionDirect, DonneeDirect } from "./TexteDirect";
import { BilanDirectProf } from "./BilanDirectProf";
import ComposerQuiz from "./ComposerQuiz";
import { ClassementDirect } from "./ClassementDirect";
import { ClassementDirectTitres } from "./ClassementDirectTitres";
import { FigureDirect } from "./DirectFigures";
import { CarteEnonce, CaseReponse } from "./EcranEnonce";
import { ApercuEleveDirect } from "./ApercuEleveDirect";
import { ChoixChapitreBanque } from "./ChoixChapitreBanque";
import { NiveauxEssai } from "./NiveauxEssai";
import { FIGURES_DIRECT } from "./directFiguresListe";
import { BANQUE_DIRECT, versQuestion } from "./directBanque";
import { creerApiEssai, elevesFictifs, NB_ELEVES_ESSAI, CHAPITRE_ESSAI, questionsEssai, questionsPartagees } from "./directEssai";
import { selectionExpress, NB_EXPRESS } from "./directExpress";
import { CarteAvantLancer, BarreAction } from "./DirectRuban";
import { AccueilEssai, BandeauEssai, ConseilEssai, FinEssai } from "./EssaiParcours";
import { SceneEssai } from "./EssaiScene";
import { moinsReussies, dejaPosees, lireCode, memoriserCode, jjmm, pctClasse, phraseClasse, SEUIL_REUSSITE } from "./directDerniere";
import { historiqueClasse, statsDeSeance } from "./directHistorique";
import { lirePoints, ecrirePoints, basculerPoint, nbParPoint } from "./directPoints";
import { pointDeSeance, marquerDejaLance, marquerEssaiFait, lireMemo, ecrireMemo } from "./directEtapes";
import { noterEvenement } from "../defisProfServeur";
import { LETTRES, COULEURS_LETTRES, TOLERANCE_DEFAUT_PCT, lireNombre, estJuste, melanger, repartitionQcm, statsNum, ecrireNombre, graduations,
  seanceActive, creerSeance, terminerSeance, classementDe, seancesPreparees, lancerSeance, majSeance, supprimerSeance, questionsDe, ajouterQuestion, majQuestion, supprimerQuestion, reponsesDe, invitesDe, retirerInvite, presentsDe, codeLisible } from "./direct";
import { CarteCode, BadgeCode, CodeContenu } from "./CodeDirect";

// ═══════════════════════════════════════════════════════════════════════════
//  ONGLET « QUESTIONS EN DIRECT » du suivi professeur (supabase/26-questions-direct.sql).
//  Le professeur lance une séance, prépare des questions (QCM ou réponse numérique), les ouvre une par une, voit les réponses
//  arriver (identifiants sur SON écran seulement), ferme, puis affiche la correction. La vue « Projeter » est anonyme.
//  Pendant qu'une question est ouverte, la projection n'affiche que le nombre de réponses (pas de résultats : ils
//  influenceraient les élèves). Le site interroge le serveur toutes les 2 s tant qu'une question est ouverte.
// ═══════════════════════════════════════════════════════════════════════════
// L'API du serveur, regroupée pour pouvoir la remplacer par celle de la séance d'essai (directEssai.js)
const API_REEL = { seanceActive, creerSeance, terminerSeance, classementDe, seancesPreparees, lancerSeance, majSeance, supprimerSeance, questionsDe, ajouterQuestion, majQuestion, supprimerQuestion, reponsesDe, invitesDe, retirerInvite, presentsDe };
const ACCENT = '#0b4f94', VERT = '#15803d', GRIS = '#475569', ETAPES_FINIES = 4;   // ruban entièrement coché
const champ = { padding: '8px 10px', fontSize: 14.5, borderRadius: 12, border: `1px solid ${KIT.bord}`, boxSizing: 'border-box', font: 'inherit' };
const ETATS = { prete: ['Prête', '#475569', '#e2e8f0'], ouverte: ['Ouverte', '#14532d', '#bbf7d0'], fermee: ['Fermée', '#7c2d12', '#fed7aa'], corrigee: ['Corrigée', '#1e3a8a', '#bfdbfe'] };
const messageErreur = e => (/direct_(seances|questions|reponses)|PGRST20|404/.test(e?.message || '') ? 'Cette fonction n’est pas encore installée sur le serveur (script supabase/26-questions-direct.sql).' : (e?.message || 'Erreur'));

// ── Histogramme d'un QCM (même rendu sur l'écran du professeur et à la projection) ──
// Lettre de réponse dans un carré de couleur, comme sur le téléphone de l'élève
function PastilleLettre({ i, taille, couleur = COULEURS_LETTRES[i % COULEURS_LETTRES.length] }) {
  return <span style={{ width: taille, height: taille, borderRadius: taille * 0.28, background: couleur, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: taille * 0.56, lineHeight: 1, justifySelf: 'center', flex: 'none' }}>{LETTRES[i]}</span>;
}

function Histo({ q, comptes, total, marquer, gros, compact }) {
  const max = Math.max(1, ...comptes);
  return (
    <div role="list" aria-label="Répartition des réponses" style={{ display: 'grid', gap: gros ? 'clamp(6px, calc(1.2 * var(--ph, 1vh)), 12px)' : 8 }}>
      {q.choix.map((c, i) => {
        const bon = marquer && i === q.bonne;
        // Avant la correction : chaque barre a la couleur de sa lettre. Après : la bonne en vert, les autres en gris.
        const teinte = bon ? VERT : marquer ? '#94a3b8' : COULEURS_LETTRES[i % COULEURS_LETTRES.length];
        const barre = <div style={{ flex: 1, minWidth: 0, height: gros ? 'clamp(22px, calc(3.4 * var(--ph, 1vh)), 34px)' : 16, background: '#f1f5f9', borderRadius: 8 }}><div style={{ height: '100%', width: `${(comptes[i] / (gros ? Math.max(1, total) : max)) * 100}%`, minWidth: comptes[i] ? 6 : 0, background: teinte, borderRadius: 8, transition: 'width .4s' }} /></div>;
        const nombre = <span style={{ fontWeight: 800, fontSize: gros ? 'clamp(16px, min(calc(1.7 * var(--pw, 1vw)), calc(3 * var(--ph, 1vh))), 28px)' : 14, flex: 'none', whiteSpace: 'nowrap', minWidth: gros ? '5.6em' : 80, textAlign: 'right' }}>{comptes[i]}{total ? ` (${Math.round((100 * comptes[i]) / total)} %)` : ''}</span>;
        // Au tableau : une ligne par réponse (lettre, texte, barre, nombre) pour que tout tienne sur l'écran avec la correction
        // À côté de l’explication : la barre passe sous le texte, qui garde toute la largeur (moins de lignes)
        if (compact) return (
          <div role="listitem" key={i} style={{ display: 'grid', gridTemplateColumns: '40px minmax(0, 1fr) auto', gap: '0 12px', alignItems: 'center', padding: '2px 10px', borderRadius: 14, border: bon ? `4px solid ${VERT}` : '4px solid transparent', background: bon ? '#f0fdf4' : 'transparent' }}>
            <PastilleLettre i={i} taille={36} couleur={teinte} />
            <div style={{ fontSize: 'clamp(16px, min(calc(1.7 * var(--pw, 1vw)), calc(3 * var(--ph, 1vh))), 28px)', lineHeight: 1.2 }}><TexteDirect t={c} />{bon && <b style={{ color: VERT, fontSize: '0.75em', marginLeft: 10, whiteSpace: 'nowrap' }}>✓ Bonne réponse</b>}
              <div style={{ display: 'flex', marginTop: 3, height: 8, overflow: 'hidden', borderRadius: 8 }}>{barre}</div></div>
            {nombre}
          </div>);
        if (gros) return (
          <div role="listitem" key={i} style={{ display: 'grid', gridTemplateColumns: '44px minmax(0, 2.4fr) minmax(0, 1fr) auto', gap: 'clamp(8px, calc(1 * var(--pw, 1vw)), 14px)', alignItems: 'center', padding: 'clamp(2px, calc(0.6 * var(--ph, 1vh)), 6px) 12px', borderRadius: 14, border: bon ? `4px solid ${VERT}` : '4px solid transparent', background: bon ? '#f0fdf4' : 'transparent' }}>
            <PastilleLettre i={i} taille={40} couleur={teinte} />
            <div style={{ fontSize: 'clamp(16px, min(calc(1.7 * var(--pw, 1vw)), calc(3 * var(--ph, 1vh))), 28px)', lineHeight: 1.2 }}><TexteDirect t={c} />{bon && <b style={{ display: 'block', color: VERT, fontSize: '0.75em' }}>✓ Bonne réponse</b>}</div>
            {barre}{nombre}
          </div>);
        return (
          <div role="listitem" key={i} style={{ display: 'grid', gridTemplateColumns: '34px 1fr', gap: 10, alignItems: 'center', padding: '4px 6px', borderRadius: 14, border: bon ? `4px solid ${VERT}` : '4px solid transparent', background: bon ? '#f0fdf4' : 'transparent' }}>
            <PastilleLettre i={i} taille={26} couleur={teinte} />
            <div>
              <div style={{ fontSize: 15, marginBottom: 4 }}><TexteDirect t={c} />{bon && <b style={{ color: VERT, marginLeft: 12, fontSize: 13.5 }}>✓ Bonne réponse</b>}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>{barre}{nombre}</div>
            </div>
          </div>);
      })}
    </div>);
}

// ── Réponses numériques : points sur un axe, médiane, et (après correction) valeur attendue avec sa tolérance ──
function PointsNum({ q, valeurs, marquer, gros }) {
  const st = statsNum(valeurs);
  if (!st.n) return <p style={{ color: GRIS, fontSize: gros ? 24 : 14 }}>Aucune réponse pour l’instant.</p>;
  const att = Number(q.attendue), tol = Math.max(Number(q.tol_rel) * Math.abs(att), Number(q.tol_abs) || 0);
  let lo = st.min, hi = st.max;
  if (marquer) { lo = Math.min(lo, att - tol); hi = Math.max(hi, att + tol); }
  if (hi === lo) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.08; lo -= pad; hi += pad;
  const W = 1000, H = 300, X0 = 40, X1 = W - 40, BASE = 230, R = 11;
  const x = v => X0 + ((v - lo) / (hi - lo)) * (X1 - X0);
  const piles = new Map(), pts = [...valeurs].filter(Number.isFinite).sort((a, b) => a - b).map(v => { const col = Math.round(x(v) / (2 * R)); const h = piles.get(col) || 0; piles.set(col, h + 1); return { v, cx: x(v), cy: BASE - R - h * (2 * R + 1) }; });
  const ticks = graduations(lo, hi, 5);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Réponses numériques : ${st.n} valeurs, médiane ${ecrireNombre(st.mediane)} ${q.unite || ''}`} style={{ width: '100%', maxHeight: gros ? 460 : 260, display: 'block' }}>
      {marquer && <rect x={x(att - tol)} y={20} width={Math.max(4, x(att + tol) - x(att - tol))} height={BASE - 20} fill="#bbf7d0" opacity=".7" />}
      {marquer && <line x1={x(att)} x2={x(att)} y1={20} y2={BASE} stroke={VERT} strokeWidth="3" />}
      <line x1={X0} x2={X1} y1={BASE} y2={BASE} stroke="#334155" strokeWidth="2" />
      {ticks.map((t, i) => <g key={i}><line x1={x(t)} x2={x(t)} y1={BASE} y2={BASE + 8} stroke="#334155" strokeWidth="2" /><text x={x(t)} y={BASE + 30} textAnchor="middle" fontSize="20" fill="#334155">{ecrireNombre(t)}</text></g>)}
      <line x1={x(st.mediane)} x2={x(st.mediane)} y1={20} y2={BASE} stroke="#7c3aed" strokeWidth="2.5" strokeDasharray="8 6" />
      {pts.map((p, i) => <circle key={i} cx={p.cx} cy={p.cy} r={R} fill={ACCENT} stroke="#fff" strokeWidth="2" />)}
      <text x={x(st.mediane) + 8} y={34} fontSize="20" fill="#7c3aed" fontWeight="700">médiane {ecrireNombre(st.mediane)}</text>
      {marquer && <text x={x(att) + 8} y={62} fontSize="20" fill={VERT} fontWeight="700">attendue {ecrireNombre(att)}{q.unite ? ` ${q.unite}` : ''}</text>}
      <text x={X1} y={H - 6} textAnchor="end" fontSize="19" fill={GRIS}>{q.unite || ''}</text>
    </svg>);
}

// ── Minuteur : réglage (durée, fermeture automatique) et compte à rebours affiché sur l'écran projeté ──
const DUREES = [[0, 'Sans minuteur'], [30, '30 s'], [60, '1 min'], [120, '2 min'], [180, '3 min'], [300, '5 min'], [600, '10 min']];
function ReglageMinuteur({ duree, setDuree, auto, setAuto }) {
  return (
    <span data-minuteur style={{ display: 'inline-flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', fontSize: 14, fontWeight: 700 }}>
      <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>Minuteur
        <select value={duree} onChange={e => setDuree(Number(e.target.value))} style={{ ...champ, padding: '6px 8px' }} aria-label="Durée du minuteur">{DUREES.map(([s, l]) => <option key={s} value={s}>{l}</option>)}</select>
      </label>
      {duree > 0 && <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontWeight: 600 }}><input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} style={{ width: 18, height: 18, accentColor: ACCENT }} />Fermer les réponses à la fin</label>}
    </span>);
}
const horloge = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function bip() {
  try { const C = window.AudioContext || window.webkitAudioContext, c = new C(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.value = 0.15; o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.5); setTimeout(() => c.close(), 800); } catch { /* son indisponible : sans importance */ }
}

// Réponses du QCM au tableau. Couleur de chaque lettre = celle du téléphone de l'élève.
// Sans schéma : grille 2 × 2 si les réponses sont courtes, sinon une colonne. Avec schéma : une colonne compacte sous le schéma.
function ChoixProjection({ q, colonne }) {
  // 4 propositions : toujours en grille 2×2 (en 1280×720, quatre propositions longues empilées sortaient de l'écran) ; texte plus petit si elles sont longues
  const grille = !colonne && q.choix.length === 4 && q.choix.every(c => !String(c).includes('\n'));
  const longues = grille && q.choix.some(c => String(c).length > 34);
  return (
    <div data-choix-projection={colonne ? 'colonne' : grille ? 'grille' : 'liste'} style={{ display: 'grid', gridTemplateColumns: grille ? 'repeat(2, minmax(0, 1fr))' : '1fr', gap: colonne ? 'clamp(6px, calc(1 * var(--ph, 1vh)), 12px)' : 'clamp(10px, calc(1.4 * var(--pw, 1vw)), 18px)' }}>
      {q.choix.map((c, i) => {
        const coul = COULEURS_LETTRES[i % COULEURS_LETTRES.length];
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: colonne ? 12 : 'clamp(12px, calc(1.4 * var(--pw, 1vw)), 20px)', lineHeight: 1.25, fontSize: colonne ? 'clamp(17px, min(calc(2 * var(--pw, 1vw)), calc(3.6 * var(--ph, 1vh))), 28px)' : longues ? 'clamp(17px, min(calc(2.2 * var(--pw, 1vw)), calc(3.7 * var(--ph, 1vh))), 34px)' : 'clamp(20px, min(calc(3 * var(--pw, 1vw)), calc(4.8 * var(--ph, 1vh))), 40px)', padding: colonne ? 'clamp(4px, calc(0.8 * var(--ph, 1vh)), 10px) 12px' : longues ? 'clamp(6px, calc(1.2 * var(--ph, 1vh)), 14px) 14px' : grille ? 'clamp(10px, calc(1.8 * var(--ph, 1vh)), 20px) 18px' : '8px 16px', border: `3px solid ${coul}40`, borderRadius: colonne ? 14 : 18, background: `linear-gradient(90deg, ${coul}14, #ffffff 60%)` }}>
            <PastilleLettre i={i} taille={colonne ? 36 : longues ? 44 : 56} /><span style={{ minWidth: 0 }}><TexteDirect t={c} /></span>
          </div>);
      })}
    </div>);
}

// ── Projection : plein écran, anonyme ──
// `integre` : la même projection, posée dans la page (écran d'essai, ramené à l'échelle) ; `sansCommandes` : les boutons sont ailleurs (téléphone).
function Projection({ q, index, total, reponses, nbEleves, onFermer, occupe, avancer, secondaire, onPrec, onSuiv, minuteur, onDonnee, code, integre, sansCommandes, diapoCode }) {
  const [masque, setMasque] = useState(false), [maintenant, setMaintenant] = useState(() => Date.now());
  const { duree, debut, auto, onFin, reglage } = minuteur;
  const actif = q.etat === 'ouverte' && duree > 0 && !!debut;
  const restant = actif ? Math.max(0, Math.ceil((debut + duree * 1000 - maintenant) / 1000)) : null;
  const finTraitee = useRef(null);
  useEffect(() => { if (!actif) return undefined; const t = setInterval(() => setMaintenant(Date.now()), 250); return () => clearInterval(t); }, [actif]);
  useEffect(() => {
    if (restant !== 0 || finTraitee.current === `${q.id}:${debut}`) return;
    finTraitee.current = `${q.id}:${debut}`; bip(); if (auto) onFin();
  }, [restant, q.id, debut, auto, onFin]);
  // Clavier (télécommande de présentation comprise) : → ou PageSuivante ou Espace = étape suivante ; ← ou PagePrécédente = question précédente ; C = masquer les commandes ; Échap = quitter
  useEffect(() => {
    if (integre) return undefined;
    const f = e => {
      if (e.target?.closest?.('input, textarea, select')) return;
      const bouton = !!e.target?.closest?.('button');
      if (e.key === 'Escape') onFermer();
      else if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !bouton)) { e.preventDefault(); if (!occupe && avancer?.fn) avancer.fn(); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); if (onPrec) onPrec(); }
      else if (e.key === 'c' || e.key === 'C') setMasque(m => !m);
      else if ((e.key === 'f' || e.key === 'F') && onDonnee) onDonnee();
    };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [onFermer, occupe, avancer, onPrec, onDonnee, integre]);
  const comptes = q.type === 'qcm' ? repartitionQcm(reponses, q.choix.length) : null;
  const n = reponses.length, resultats = q.etat === 'fermee' || q.etat === 'corrigee';
  const avecChoixGauche = !!q.figure && q.type === 'qcm' && !resultats;
  const histoQcm = q.type === 'qcm' ? <div><Histo q={q} comptes={comptes} total={n} marquer={q.etat === 'corrigee'} gros compact={q.etat === 'corrigee' && !!q.explication} /><div style={{ textAlign: 'right', fontSize: 'clamp(15px, min(calc(1.5 * var(--pw, 1vw)), calc(2.6 * var(--ph, 1vh))), 22px)', color: GRIS, fontWeight: 700, padding: '2px 12px 0' }}>{n} réponse{n > 1 ? 's' : ''}</div></div> : null;
  const avancement = (
    <div aria-live="polite">
      <div style={{ fontSize: 'clamp(20px, min(calc(3 * var(--pw, 1vw)), calc(4.4 * var(--ph, 1vh))), 44px)', fontWeight: 800, marginBottom: 6 }}>{nbEleves ? `${n} / ${nbEleves} ont répondu` : `${n} réponse${n > 1 ? 's' : ''}`}</div>
      <div style={{ height: 'clamp(12px, calc(2.2 * var(--ph, 1vh)), 22px)', background: '#e2e8f0', borderRadius: 12, overflow: 'hidden' }}><div style={{ height: '100%', width: `${nbEleves ? Math.min(100, (100 * n) / nbEleves) : 0}%`, background: ACCENT, transition: 'width .4s' }} /></div>
    </div>);
  const ecran = (
    <div role={integre ? 'region' : 'dialog'} aria-modal={integre ? undefined : 'true'} aria-label="Projection de la question" data-projection={integre ? 'integree' : 'plein-ecran'} style={{ ...(integre ? { position: 'relative', height: '100%' } : { position: 'fixed', inset: 0, zIndex: 100000 }), background: '#fff', color: '#0f172a', overflow: 'auto', padding: 'clamp(24px, calc(5 * var(--ph, 1vh)), 72px) clamp(24px, calc(5 * var(--pw, 1vw)), 80px)', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: q.etat === 'corrigee' ? 'clamp(8px, calc(1.4 * var(--ph, 1vh)), 20px)' : 'clamp(12px, calc(2.4 * var(--ph, 1vh)), 28px)' }}>
      {/* Premier écran de la séance avec code : le code en grand, le temps que la classe le tape */}
      {diapoCode && <CodeContenu code={diapoCode.code} nb={diapoCode.nb} />}
      {!diapoCode && <>
      {code && <><BadgeCode code={code} /><div aria-hidden="true" style={{ height: 'clamp(40px, 5vh, 64px)', flex: 'none' }} /></>}
      {q.etat === 'prete' && <div style={{ fontSize: 'clamp(16px, calc(1.8 * var(--pw, 1vw)), 22px)', fontWeight: 800, color: '#c2410c' }}>Question pas encore ouverte aux élèves</div>}
      {restant !== null && (
        <div data-compte-a-rebours aria-live="off" style={{ position: 'fixed', top: 14, right: 18, zIndex: 3001, textAlign: 'right' }}>
          <div style={{ fontSize: 'clamp(34px, calc(5 * var(--pw, 1vw)), 72px)', fontWeight: 900, lineHeight: 1, color: restant <= 10 ? '#b91c1c' : '#0f172a', fontVariantNumeric: 'tabular-nums' }}>{restant === 0 ? 'Temps écoulé' : horloge(restant)}</div>
          <div style={{ marginTop: 6, width: 'clamp(120px, calc(14 * var(--pw, 1vw)), 220px)', height: 10, background: '#e2e8f0', borderRadius: 6, overflow: 'hidden', marginLeft: 'auto' }}><div style={{ height: '100%', width: `${(100 * restant) / duree}%`, background: restant <= 10 ? '#b91c1c' : ACCENT, transition: 'width .25s linear' }} /></div>
        </div>)}
      <div style={{ display: 'grid', marginTop: 'auto', gridTemplateColumns: q.figure ? 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))' : '1fr', gap: 'clamp(16px, calc(2.4 * var(--pw, 1vw)), 36px)', alignItems: 'start' }}>
        {(() => {
          const contenu = <><TexteDirect t={q.enonce} />{(q.donnee_visible || q.etat === 'corrigee') && <DonneeDirect t={q.donnee} />}</>;
          const reserve = restant !== null ? 'clamp(120px, calc(16 * var(--pw, 1vw)), 260px)' : 0;
          // Avec un schéma : énoncé puis propositions dans la colonne de gauche ; le schéma garde toute la colonne de droite (décision de Nils, 03/12/2026)
          return q.figure
            ? <div style={{ display: 'grid', gap: 'clamp(10px, calc(2 * var(--ph, 1vh)), 24px)', alignContent: 'start' }}>
                <div style={{ fontSize: resultats ? 'clamp(18px, min(calc(1.9 * var(--pw, 1vw)), calc(3.2 * var(--ph, 1vh))), 32px)' : avecChoixGauche ? 'clamp(18px, min(calc(2.3 * var(--pw, 1vw)), calc(3.7 * var(--ph, 1vh))), 36px)' : 'clamp(20px, min(calc(2.7 * var(--pw, 1vw)), calc(4.3 * var(--ph, 1vh))), 40px)', fontWeight: 800, lineHeight: 1.25, paddingRight: reserve }}>{contenu}</div>
                {avecChoixGauche && <ChoixProjection q={q} colonne />}
              </div>
            : <CarteEnonce taille={resultats ? 'clamp(20px, min(calc(2.2 * var(--pw, 1vw)), calc(3.8 * var(--ph, 1vh))), 36px)' : String(q.enonce).length > 180 ? 'clamp(22px, min(calc(2.6 * var(--pw, 1vw)), calc(4.4 * var(--ph, 1vh))), 42px)' : String(q.enonce).length > 120 ? 'clamp(22px, min(calc(3 * var(--pw, 1vw)), calc(5 * var(--ph, 1vh))), 46px)' : 'clamp(24px, min(calc(3.6 * var(--pw, 1vw)), calc(6.2 * var(--ph, 1vh))), 52px)'} droite={reserve}>{contenu}</CarteEnonce>;
        })()}
        {/* Avec un schéma : le schéma dans la colonne de droite, puis « n / N ont répondu » en dessous */}
        {q.figure && <div style={{ display: 'grid', gap: 'clamp(12px, calc(2.4 * var(--ph, 1vh)), 28px)' }}><FigureDirect cle={q.figure} largeurMax={620} hauteurMax={resultats ? 'calc(26 * var(--ph, 1vh))' : 'calc(45 * var(--ph, 1vh))'} />{q.etat === 'ouverte' && avancement}</div>}
      </div>
      {q.type === 'qcm' && !resultats && !q.figure && <ChoixProjection q={q} />}
      {q.type === 'num' && !resultats && <CaseReponse unite={q.unite} />}
      {q.etat === 'ouverte' && !q.figure && avancement}
      {/* Après la fermeture : la répartition ; à la correction, l’explication à côté (empilées, elles sortaient d’un écran 1280×720) */}
      {(resultats || (q.etat === 'corrigee' && q.explication)) && <div data-resultats style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(10px, calc(1.8 * var(--pw, 1vw)), 28px)', alignItems: 'flex-start' }}>
        {resultats && q.type === 'qcm' && <div style={{ flex: '13 1 min(100%, 480px)', minWidth: 0 }}>{histoQcm}</div>}
        {resultats && q.type === 'num' && <div style={{ flex: '13 1 min(100%, 480px)', minWidth: 0 }}>
          <div style={{ fontSize: 'clamp(15px, min(calc(1.5 * var(--pw, 1vw)), calc(2.6 * var(--ph, 1vh))), 22px)', color: GRIS, fontWeight: 700, textAlign: 'right' }}>{n} réponse{n > 1 ? 's' : ''}</div>
          <PointsNum q={q} valeurs={reponses.map(r => r.valeur)} marquer={q.etat === 'corrigee'} gros />
        </div>}
        {q.etat === 'corrigee' && q.explication && <div style={{ flex: '10 1 min(100%, 360px)', fontSize: 'clamp(15px, min(calc(1.55 * var(--pw, 1vw)), calc(2.6 * var(--ph, 1vh))), 26px)', lineHeight: 1.25, background: '#f1f5f9', borderRadius: 16, padding: 'clamp(8px, calc(1.2 * var(--ph, 1vh)), 16px) 20px' }}><CorrectionDirect t={q.explication} /></div>}
      </div>}
      </>}
      {sansCommandes ? null : masque
        ? <button type="button" onClick={() => setMasque(false)} aria-label="Afficher les commandes" style={{ position: 'fixed', right: 12, bottom: 12, zIndex: 3001, ...styleBouton(false, GRIS), opacity: 0.6, padding: '6px 12px' }}>⋯</button>
        : (
          <div data-commandes-projection style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 'auto', padding: '10px 0 6px', borderTop: '1px solid #e2e8f0', position: 'sticky', bottom: 0, background: '#fff', zIndex: 2 }}>
            <button type="button" onClick={onPrec} disabled={!onPrec} aria-label="Question précédente (flèche gauche)" style={styleBouton(false, GRIS)}>←</button>
            <span style={{ fontWeight: 800, color: GRIS }}>{diapoCode ? 'Code de la séance' : `Question ${index + 1} / ${total}`}</span>
            {avancer && <button type="button" data-action-principale={integre ? true : undefined} className={integre ? 'essai-a-cliquer' : undefined} onClick={avancer.fn || undefined} disabled={occupe || !avancer.fn} style={{ ...styleBouton(true, avancer.couleur), fontSize: 18, padding: '10px 22px' }}>{avancer.lib}</button>}
            {!diapoCode && reglage}
            {onDonnee && q.donnee && q.etat !== 'corrigee' && <button type="button" onClick={onDonnee} disabled={occupe} style={styleBouton(!!q.donnee_visible, ACCENT)}>{q.donnee_visible ? 'Masquer la formule (F)' : 'Montrer la formule (F)'}</button>}
            {secondaire && <button type="button" onClick={secondaire.fn} disabled={occupe} style={styleBouton(false, GRIS)}>{secondaire.lib}</button>}
            <button type="button" onClick={onSuiv} disabled={!onSuiv} aria-label="Question suivante sans changer d’état" style={styleBouton(false, GRIS)}>→</button>
            {!integre && <>
              <span style={{ flex: 1 }} />
              <button type="button" onClick={() => setMasque(true)} style={styleBouton(false, GRIS)}>Masquer (C)</button>
              <button type="button" onClick={() => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); } catch { /* plein écran refusé */ } }} style={styleBouton(false, GRIS)}>Plein écran</button>
              <button type="button" onClick={onFermer} style={styleBouton(false, GRIS)}>Quitter (Échap)</button>
            </>}
          </div>)}
    </div>);
  return integre ? ecran : createPortal(ecran, document.body);
}

// ── Aperçu de la question et de son corrigé (écran du professeur seulement, à ne pas projeter) ──
function ApercuQuestion({ q }) {
  const tol = q.type === 'num' ? (q.tol_abs > 0 && !(q.tol_rel > 0) ? `± ${ecrireNombre(q.tol_abs)}` : `± ${ecrireNombre(Math.round(q.tol_rel * 1000) / 10)} %`) : '';
  return (
    <div data-apercu-question style={{ marginTop: 8, padding: '10px 14px', background: '#f8fafc', border: '1px dashed #94a3b8', borderRadius: 12, display: 'grid', gap: 8, fontSize: 14.5 }}>
      <b style={{ color: GRIS, fontSize: 13 }}>Aperçu (visible de vous seul)</b>
      {q.figure && <FigureDirect cle={q.figure} largeurMax={420} />}
      {q.donnee && <div><b>Formule donnée</b> <i style={{ color: GRIS }}>({q.donnee_visible ? 'affichée aux élèves' : 'masquée par défaut, à montrer en un clic'})</i> : <TexteDirect t={q.donnee} /></div>}
      {q.type === 'qcm'
        ? <ol type="A" style={{ margin: 0, paddingLeft: 24, display: 'grid', gap: 3 }}>{q.choix.map((c, i) => <li key={i} style={i === q.bonne ? { color: VERT, fontWeight: 800 } : undefined}><TexteDirect t={c} />{i === q.bonne ? ' ✓' : ''}</li>)}</ol>
        : <div><b style={{ color: VERT }}>Réponse attendue : {ecrireNombre(q.attendue)}{q.unite ? ` ${q.unite}` : ''}</b> <span style={{ color: GRIS }}>(tolérance {tol})</span></div>}
      {q.explication ? <div style={{ background: '#fff', borderRadius: 10, padding: '8px 12px', border: `1px solid ${KIT.bord}` }}><b>Corrigé</b><CorrectionDirect t={q.explication} /></div> : <i style={{ color: GRIS }}>Pas de corrigé rédigé pour cette question.</i>}
    </div>);
}

// ── Séances préparées à l'avance (brouillons) ──
function Brouillons({ liste, onOuvrir, onLancer, onSupprimer, occupe }) {
  // une séance préparée sans aucune question n'a rien à montrer : on ne l'affiche pas
  const utiles = (liste || []).filter(b => (b.direct_questions?.[0]?.count ?? 0) > 0);
  if (!utiles.length) return null;
  return (
    <details data-brouillons style={{ ...styleBoite, maxWidth: 640, marginTop: 12 }}>
      <summary style={{ cursor: 'pointer', fontSize: 16, fontWeight: 700 }}>Séances préparées ({utiles.length})</summary>
      <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'grid', gap: 8 }}>
        {utiles.map(b => {
          const n = b.direct_questions?.[0]?.count ?? 0;
          return (
            <li key={b.id} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', borderTop: `1px solid ${KIT.bord}`, paddingTop: 8 }}>
              <span style={{ flex: '1 1 220px' }}><b>{b.titre}</b><br /><span style={{ color: GRIS, fontSize: 13.5 }}>{n} question{n > 1 ? 's' : ''}{b.prevue_le ? ` · prévue le ${new Date(b.prevue_le + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}` : ''}</span></span>
              <button type="button" onClick={() => onOuvrir(b)} disabled={occupe} style={stylePetitBouton(false, ACCENT)}>Modifier / relire</button>
              <button type="button" onClick={() => onLancer(b)} disabled={occupe || n === 0} style={stylePetitBouton(true, VERT)}>Lancer</button>
              <button type="button" onClick={() => onSupprimer(b)} disabled={occupe} style={stylePetitBouton(false, '#b91c1c')}>Supprimer</button>
            </li>);
        })}
      </ul>
    </details>);
}

// ── Formulaire d'ajout d'une question ──
function FormQuestion({ onAjouter, occupe }) {
  const [type, setType] = useState('qcm'), [enonce, setEnonce] = useState(''), [choix, setChoix] = useState(['', '', '', '']), [bonne, setBonne] = useState(0), [garder, setGarder] = useState(false);
  const [attendue, setAttendue] = useState(''), [tol, setTol] = useState(String(TOLERANCE_DEFAUT_PCT)), [unite, setUnite] = useState(''), [explication, setExplication] = useState(''), [donnee, setDonnee] = useState(''), [figure, setFigure] = useState(''), [msg, setMsg] = useState('');
  const envoyer = async e => {
    e.preventDefault(); setMsg('');
    if (!enonce.trim()) return setMsg('Écrivez l’énoncé.');
    let q;
    if (type === 'qcm') {
      const pleins = choix.map((c, i) => ({ c: c.trim(), i })).filter(x => x.c);
      if (pleins.length < 2) return setMsg('Au moins deux propositions.');
      const b = pleins.findIndex(x => x.i === bonne);
      if (b < 0) return setMsg('La bonne réponse doit être une proposition remplie.');
      const m = garder ? { choix: pleins.map(x => x.c), bonne: b } : melanger(pleins.map(x => x.c), b);
      q = { type: 'qcm', enonce: enonce.trim(), choix: m.choix, bonne: m.bonne };
    } else {
      const a = lireNombre(attendue), t = lireNombre(tol);
      if (a === null) return setMsg('Valeur attendue : écrivez un nombre (ex. 1,5 ou 1,5×10^-3).');
      if (t === null || t < 0 || t > 100) return setMsg('Tolérance : un pourcentage entre 0 et 100.');
      q = { type: 'num', enonce: enonce.trim(), attendue: a, tol_rel: t / 100, unite: unite.trim() || null };
    }
    if (explication.trim()) q.explication = explication.trim();
    if (figure) q.figure = figure;
    if (donnee.trim()) q.donnee = donnee.trim();
    if (await onAjouter(q)) { setEnonce(''); setChoix(['', '', '', '']); setBonne(0); setAttendue(''); setExplication(''); setFigure(''); setDonnee(''); }
  };
  return (
    <form onSubmit={envoyer} style={{ ...styleBoite, display: 'grid', gap: 10, margin: '12px 0' }}>
      <b style={{ fontSize: 16 }}><Pic n="plus"/>Ajouter une question</b>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" onClick={() => setType('qcm')} style={styleBouton(type === 'qcm', ACCENT)}>QCM</button>
        <button type="button" onClick={() => setType('num')} style={styleBouton(type === 'num', ACCENT)}>Réponse numérique</button>
      </div>
      <label style={{ display: 'grid', gap: 4, fontWeight: 700, fontSize: 14 }}>Énoncé
        <textarea value={enonce} onChange={e => setEnonce(e.target.value)} rows={3} maxLength={1200} style={champ} placeholder="Ex. Quelle est la formule de l’ion sulfate ?" />
      </label>
      <label style={{ display: 'grid', gap: 4, fontWeight: 700, fontSize: 14 }}>Formule donnée (facultatif, masquée par défaut : vous la montrez d’un clic)
        <input value={donnee} onChange={e => setDonnee(e.target.value)} maxLength={300} style={champ} placeholder="Ex. q_V = v·S" />
      </label>
      {enonce && <div style={{ fontSize: 14.5, color: GRIS }}>Aperçu : <TexteDirect t={enonce} style={{ color: KIT.txt }} /></div>}
      <small style={{ color: GRIS }}>Écriture des formules : <code>H_2O</code>, <code>SO_4^{'{2-}'}</code>, <code>10^-3</code>, <code>\frac{'{a}{b}'}</code> (fraction), <code>\vec{'{F}'}</code> (vecteur).</small>
      {type === 'qcm' ? (
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 6 }}>
          <legend style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Propositions (cochez la bonne)</legend>
          {choix.map((c, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="radio" name="bonne" checked={bonne === i} onChange={() => setBonne(i)} aria-label={`Proposition ${LETTRES[i]} : bonne réponse`} style={{ width: 20, height: 20, accentColor: VERT }} />
              <b style={{ width: 20 }}>{LETTRES[i]}</b>
              <input value={c} onChange={e => setChoix(cs => cs.map((x, k) => (k === i ? e.target.value : x)))} maxLength={200} style={{ ...champ, flex: 1 }} aria-label={`Texte de la proposition ${LETTRES[i]}`} />
            </div>))}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {choix.length < 6 && <button type="button" onClick={() => setChoix(cs => [...cs, ''])} style={stylePetitBouton(false, GRIS)}>+ proposition</button>}
            <label style={{ fontSize: 13.5, display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" checked={garder} onChange={e => setGarder(e.target.checked)} /> Garder cet ordre (sinon l’ordre est mélangé)</label>
          </div>
        </fieldset>
      ) : (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <label style={{ display: 'grid', gap: 4, fontWeight: 700, fontSize: 14 }}>Valeur attendue<input value={attendue} onChange={e => setAttendue(e.target.value)} inputMode="decimal" style={{ ...champ, width: 150 }} /></label>
          <label style={{ display: 'grid', gap: 4, fontWeight: 700, fontSize: 14 }}>Tolérance (%)<input value={tol} onChange={e => setTol(e.target.value)} inputMode="decimal" style={{ ...champ, width: 90 }} /></label>
          <label style={{ display: 'grid', gap: 4, fontWeight: 700, fontSize: 14 }}>Unité (affichée à l’élève)<input value={unite} onChange={e => setUnite(e.target.value)} maxLength={20} style={{ ...champ, width: 140 }} placeholder="mol" /></label>
        </div>)}
      <label style={{ display: 'grid', gap: 4, fontWeight: 700, fontSize: 14 }}>Schéma joint (facultatif)
        <select value={figure} onChange={e => setFigure(e.target.value)} style={champ}><option value="">Aucun schéma</option>{FIGURES_DIRECT.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      </label>
      {figure && <FigureDirect cle={figure} largeurMax={320} />}
      <label style={{ display: 'grid', gap: 4, fontWeight: 700, fontSize: 14 }}>Explication affichée avec la correction (facultatif)
        <textarea value={explication} onChange={e => setExplication(e.target.value)} rows={2} maxLength={1200} style={champ} />
      </label>
      {msg && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700 }}>{msg}</div>}
      <div><button type="submit" disabled={occupe} style={styleBouton(true, ACCENT)}>Ajouter à la séance</button></div>
    </form>);
}

// ── Banque de questions : un chapitre du menu = une série de questions courtes, rangées par capacité exigible du programme ──
const NIVEAUX_Q = ['', 'facile', 'moyen', 'difficile'];
function BanqueDirect({ onAjouter, dejaPresentes, occupe, chapitreInitial, points, chapitrePoints, onLancerInteractif }) {
  const chapitres = Object.entries(BANQUE_DIRECT);
  const [chap, setChap] = useState(BANQUE_DIRECT[chapitreInitial] ? chapitreInitial : chapitres[0]?.[0] || ''), [choisies, setChoisies] = useState(() => new Set()), [msg, setMsg] = useState('');
  const [theme, setTheme] = useState(''), [niv, setNiv] = useState(''), [genre, setGenre] = useState(''), [vueEleve, setVueEleve] = useState(null), [essai, setEssai] = useState(null);
  const fermerEssai = useCallback(() => setEssai(null), []), allerEssai = useCallback(i => setEssai(e => ({ ...e, i })), []);
  const B0 = BANQUE_DIRECT[chap];
  if (!B0) return null;
  const B = B0;
  const pointsActifs = chap === chapitrePoints && points && points.size ? points : null;   // points traités cochés : les autres sont repliés, jamais cachés
  const deja = bq => dejaPresentes.has(bq.enonce);
  const capTheme = Object.fromEntries(B.capacites.map(c => [c[0], c[2]]));
  const visibles = B.questions.filter(q => (!theme || capTheme[q.cap] === theme) && (!niv || String(q.niv) === niv) && (!genre || (genre !== 'geste' && (genre === 'calcul') === (q.type === 'num'))));
  // Questions interactives du chapitre : rangées avec les autres, sous la même capacité ; elles se lancent une par une (pas de case à cocher)
  const interactives = niv || (genre && genre !== 'geste') ? [] : activitesDuChapitre(chap).filter(a => !theme || capTheme[a.cap] === theme);
  const ajoutables = visibles.filter(q => !deja(q));
  const aAjouter = ajoutables.filter(q => choisies.has(q.id));
  const toutes = ajoutables.length > 0 && aAjouter.length === ajoutables.length;
  const filtrer = f => { f(); setChoisies(new Set()); setMsg(''); };
  const bascule = id => setChoisies(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const ajouter = async liste => {
    setMsg('');
    if (!liste.length) return setMsg('Cochez au moins une question.');
    // Ordre par défaut : de la plus facile à la plus difficile (à difficulté égale, l'ordre du programme) ; le professeur peut ensuite réordonner avec ↑ ↓
    const parDifficulte = [...liste].sort((x, y) => (x.niv || 0) - (y.niv || 0));
    if (await onAjouter(parDifficulte.map(bq => versQuestion(bq)))) { setChoisies(new Set()); setMsg(`${liste.length} question${liste.length > 1 ? 's ajoutées' : ' ajoutée'} à la séance.`); }
  };
  return (
    <details data-banque open={!!chapitreInitial} style={{ ...styleBoite, margin: '12px 0' }}>
      <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 16 }}><Pic n="book"/>Piocher dans la banque de questions</summary>
      <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
        <p style={{ margin: 0, color: GRIS, fontSize: 13.5, lineHeight: 1.5 }}>Questions courtes, lisibles au tableau, rangées par capacité exigible du programme. Les questions avec calcul (<Pic n="abacus"/>, bordure orange) prennent plus de temps : filtrez « Qualitatives seulement » pour garder un rythme vif. Les propositions sont mélangées à l’ajout. Dépliez « Voir le corrigé » pour vérifier avant d’ajouter.</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {chapitres.length > 1 && <ChoixChapitreBanque banque={BANQUE_DIRECT} valeur={chap} onChoisir={id => filtrer(() => { setChap(id); setTheme(''); setNiv(''); setGenre(''); })} />}
          <label style={{ display: 'grid', gap: 4, fontWeight: 700, fontSize: 14 }}>Sous-thème
            <select value={theme} onChange={e => filtrer(() => setTheme(e.target.value))} style={champ} aria-label="Filtrer par sous-thème"><option value="">Tous les sous-thèmes</option>{B.themes.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          </label>
          <label style={{ display: 'grid', gap: 4, fontWeight: 700, fontSize: 14 }}>Difficulté
            <select value={niv} onChange={e => filtrer(() => setNiv(e.target.value))} style={champ} aria-label="Filtrer par difficulté"><option value="">Toutes</option>{[1, 2, 3].map(n => <option key={n} value={String(n)}>{NIVEAUX_Q[n]}</option>)}</select>
          </label>
          <label style={{ display: 'grid', gap: 4, fontWeight: 700, fontSize: 14 }}>Type de question
            <select value={genre} onChange={e => filtrer(() => setGenre(e.target.value))} style={champ} aria-label="Filtrer par type de question"><option value="">Toutes</option><option value="geste">Interactives seulement</option><option value="quali">Qualitatives seulement (rythme rapide)</option><option value="calcul">Avec calcul seulement</option></select>
          </label>
        </div>
        <div data-barre-banque style={{ position: 'sticky', top: 0, zIndex: 2, background: '#fff', border: `1px solid ${KIT.bord}`, borderRadius: 12, padding: '8px 12px', display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 800, fontSize: 14.5, cursor: ajoutables.length ? 'pointer' : 'default' }}>
            <input type="checkbox" checked={toutes} disabled={!ajoutables.length} onChange={() => setChoisies(toutes ? new Set() : new Set(ajoutables.map(q => q.id)))} style={{ width: 20, height: 20, accentColor: ACCENT }} />
            Tout sélectionner ({ajoutables.length})
          </label>
          <span style={{ color: GRIS, fontSize: 13.5 }}>{visibles.length} question{visibles.length > 1 ? 's' : ''} affichée{visibles.length > 1 ? 's' : ''} sur {B.questions.length}</span>
          <button type="button" data-ajout-express disabled={occupe || !ajoutables.length} onClick={() => ajouter(selectionExpress(B0, { deja: dejaPresentes, points: pointsActifs }))} style={{ ...styleBouton(false, ACCENT), marginLeft: 'auto' }}>+ {NB_EXPRESS} questions variées</button>
          <button type="button" disabled={occupe || !aAjouter.length} onClick={() => ajouter(aAjouter)} style={styleBouton(true, ACCENT)}>Ajouter la sélection ({aAjouter.length})</button>
        </div>
        {msg && <div role="status" style={{ color: msg.includes('ajout') ? VERT : '#b91c1c', fontWeight: 700 }}>{msg}</div>}
        <b style={{ fontSize: 15 }}>{B.niveau} · {B.rubrique} · {B.titre}</b>
        {!visibles.length && !interactives.length && <p style={{ color: GRIS, margin: 0 }}>Aucune question avec ces filtres.</p>}
        {B.capacites.map(([cle, texte]) => {
          const qs = visibles.filter(q => q.cap === cle), gestes = interactives.filter(a => a.cap === cle);
          if (!qs.length && !gestes.length) return null;
          const replie = !!pointsActifs && !pointsActifs.has(capTheme[cle]);
          return (
            <section key={cle} aria-label={texte} data-point-replie={replie || undefined} style={{ borderTop: `1px solid ${KIT.bord}`, paddingTop: 8 }}>
              <details open={!replie || undefined}>
              <summary style={{ fontSize: 13.5, color: '#0b4f94', fontWeight: 800, marginBottom: 6, cursor: replie ? 'pointer' : 'default', listStyle: replie ? undefined : 'none' }}>{texte}{replie && <span style={{ color: GRIS, fontWeight: 600 }}> (point non traité, {qs.length} question{qs.length > 1 ? 's' : ''})</span>}</summary>
              <div style={{ display: 'grid', gap: 8 }}>
                {qs.map(q => (
                  <div key={q.id} style={{ display: 'grid', gridTemplateColumns: '24px 1fr', gap: 8, alignItems: 'start', opacity: deja(q) ? 0.55 : 1, borderLeft: `5px solid ${q.type === 'num' ? '#f59e0b' : '#60a5fa'}`, paddingLeft: 8 }}>
                    <input type="checkbox" checked={choisies.has(q.id) && !deja(q)} disabled={deja(q)} onChange={() => bascule(q.id)} aria-label={`Choisir la question ${q.id}`} style={{ width: 20, height: 20, marginTop: 2, accentColor: ACCENT }} />
                    <div>
                      <div style={{ fontSize: 14.5 }}><TexteDirect t={q.enonce} /></div>
                      <div style={{ fontSize: 12.5, color: GRIS, margin: '2px 0' }}><span style={{ fontWeight: 800, borderRadius: 8, padding: '1px 8px', marginRight: 6, background: q.type === 'num' ? '#fef3c7' : '#dbeafe', color: q.type === 'num' ? '#92400e' : '#1e40af' }}>{q.type === 'num' ? <><Pic n="abacus"/>Calcul</> : <><Pic n="chat"/>Qualitative</>}</span>{q.type === 'qcm' ? `QCM · ${q.choix.length} propositions` : `Numérique · ${q.unite || 'sans unité'}`} · {NIVEAUX_Q[q.niv]}{q.figure ? ' · avec schéma' : ''}{deja(q) ? ' · déjà dans la séance' : ''}</div>
                      <div style={{ margin: '2px 0 4px' }}><button type="button" data-apercu-eleve-banque onClick={() => setVueEleve({ liste: visibles.map(x => versQuestion(x)), i: visibles.indexOf(q) })} style={stylePetitBouton(false, ACCENT)}>Voir comme les élèves</button></div>
                      <details>
                        <summary style={{ cursor: 'pointer', fontSize: 13, color: ACCENT, fontWeight: 700 }}>{q.figure ? 'Voir le schéma et le corrigé' : 'Voir le corrigé'}</summary>
                        {q.figure && <FigureDirect cle={q.figure} largeurMax={320} style={{ margin: '6px 0' }} />}
                        {q.type === 'qcm'
                          ? <ol type="A" style={{ margin: '4px 0', paddingLeft: 22, fontSize: 13.5 }}>{q.choix.map((c, i) => <li key={i} style={{ fontWeight: i === q.bonne ? 800 : 400, color: i === q.bonne ? VERT : 'inherit' }}><TexteDirect t={c} />{i === q.bonne ? ' ✓' : ''}</li>)}</ol>
                          : <p style={{ margin: '4px 0', fontSize: 13.5 }}><b>Réponse attendue :</b> {ecrireNombre(q.attendue)} {q.unite} (tolérance {Math.round(q.tol_rel * 100)} %)</p>}
                        <div style={{ fontSize: 13.5, background: '#f1f5f9', borderRadius: 10, padding: '8px 12px', marginTop: 6 }}><CorrectionDirect t={q.explication} /></div>
                      </details>
                    </div>
                  </div>))}
                {gestes.map(a => (
                  <div key={a.id} data-interactive-banque style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', borderLeft: '5px solid #15803d', paddingLeft: 8 }}>
                    <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                      <div style={{ fontSize: 14.5 }}>{a.nom}</div>
                      <div style={{ fontSize: 12.5, margin: '2px 0' }}><span style={{ fontWeight: 800, borderRadius: 8, padding: '1px 8px', background: '#dcfce7', color: '#14532d' }}><Pic n="hand"/>Interactive</span> <span style={{ color: GRIS }}>{TYPES_INTERACTIFS[a.type]}</span></div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" data-essayer onClick={() => setEssai({ i: interactives.indexOf(a) })} style={{ ...stylePetitBouton(false, ACCENT), minHeight: 44 }}>Essayer</button>
                      {onLancerInteractif && <button type="button" data-lancer onClick={e => { const d = e.currentTarget.closest('details[data-ajouter-questions]'); if (d) d.open = false; onLancerInteractif(a.cle); }} disabled={occupe} style={{ ...stylePetitBouton(true, '#15803d'), minHeight: 44 }}>Lancer</button>}
                    </div>
                  </div>))}
              </div>
              </details>
            </section>);
        })}
      </div>
      {essai && interactives[essai.i] && <Essai liste={interactives} i={essai.i} setI={allerEssai} onFermer={fermerEssai} />}
      {vueEleve && <ApercuEleveDirect liste={vueEleve.liste} debut={vueEleve.i} onFermer={() => setVueEleve(null)} note="L’ordre des propositions d’un QCM est mélangé quand la question est ajoutée à la séance." />}
    </details>);
}

// ── Pilotage d'une question (écran du professeur : identifiants visibles, ne pas projeter) ──
function Pilotage({ q, reponses, eleves, onDonnee, occupe }) {
  const carnetP = useCarnet();
  const parId = new Map(eleves.map(e => [e.user_id, e.identifiant]));
  const repondus = reponses.map(r => ({ ...r, id: parId.get(r.user_id) || '?' })).sort((a, b) => a.id.localeCompare(b.id));
  const ont = new Set(reponses.map(r => r.user_id)), absents = eleves.filter(e => !ont.has(e.user_id));
  const affiche = r => (q.type === 'qcm' ? (LETTRES[r.choix] || '?') : `${ecrireNombre(r.valeur)}${q.unite ? ` ${q.unite}` : ''}`);
  return (
    <section data-pilotage aria-label="Réponses de la classe" style={{ ...styleBoite, margin: '12px 0', border: `2px solid ${ACCENT}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'baseline' }}>
        <b style={{ fontSize: 17 }}>{eleves.length ? `${repondus.length} / ${eleves.length} ont répondu` : `${repondus.length} réponse${repondus.length > 1 ? 's' : ''}`}</b>
        {onDonnee && q.donnee && q.etat !== 'corrigee' && <button type="button" onClick={onDonnee} disabled={occupe} style={styleBouton(!!q.donnee_visible, ACCENT)}>{q.donnee_visible ? 'Masquer la formule aux élèves' : 'Montrer la formule aux élèves'}</button>}
        <small style={{ color: '#b45309', fontWeight: 700 }}>Écran du professeur : ne pas projeter cette page (utilisez « Au tableau »)</small>
      </div>
      {q.type === 'qcm' ? <div style={{ margin: '10px 0' }}><Histo q={q} comptes={repartitionQcm(reponses, q.choix.length)} total={repondus.length} marquer /></div>
        : <div style={{ margin: '10px 0' }}><PointsNum q={q} valeurs={reponses.map(r => r.valeur)} marquer /></div>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {repondus.map(r => <span key={r.user_id} style={{ padding: '3px 9px', borderRadius: 10, fontSize: 13.5, fontWeight: 700, background: estJuste(q, r) ? '#dcfce7' : '#fee2e2', color: estJuste(q, r) ? '#14532d' : '#7f1d1d' }}>{nomAffiche(carnetP, r.id)} : {affiche(r)} {estJuste(q, r) ? '✓' : '✗'}</span>)}
      </div>
      {absents.length > 0 && <p style={{ margin: '10px 0 0', fontSize: 13.5, color: GRIS }}><b>Pas encore répondu :</b> {absents.map(e => nomAffiche(carnetP, e.identifiant)).join(', ')}</p>}
    </section>);
}

const MEMO_CHAPITRE = 'direct-chapitre';   // chapitre choisi à l'essai : proposé d'office pour la vraie séance
// Pendant l'essai, les boutons flottants (« Un problème ? », « Calculatrice ») cacheraient le téléphone et le tableau
const STYLE_ESSAI = '[data-signaler],[data-calculatrice-bouton]{display:none!important}@keyframes essaiHalo{0%,100%{box-shadow:0 0 0 0 rgba(21,128,61,.55)}50%{box-shadow:0 0 0 10px rgba(21,128,61,0)}}.essai-a-cliquer:not(:disabled){animation:essaiHalo 1.6s ease-in-out infinite}@media (prefers-reduced-motion: reduce){.essai-a-cliquer{animation:none!important}}';

// Séance lancée, pas encore commencée : une seule action, passer au tableau
function CarteTableau({ titre, code, nb, classeNom, onTableau, occupe }) {
  return (
    <section data-carte-tableau style={{ margin: '10px 0', padding: 'clamp(16px, 3vw, 24px)', background: 'linear-gradient(160deg, #eaf2fb 0%, #ffffff 70%)', border: `2px solid ${ACCENT}`, borderRadius: 20, display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <span aria-hidden="true" style={{ flex: 'none', width: 56, height: 56, borderRadius: 16, background: '#fff', border: `1px solid ${KIT.bord}`, color: ACCENT, display: 'grid', placeItems: 'center' }}><Pic n="projector" t={34} /></span>
        <div>
          <div style={{ fontSize: 13.5, color: GRIS, fontWeight: 700 }}><Pic n="pin" />{titre}</div>
          <h3 style={{ margin: '2px 0 0', fontFamily: "'Outfit', sans-serif", fontSize: 'clamp(20px, 3vw, 25px)', color: '#0c1a2e' }}>Votre séance est prête&nbsp;: passez au tableau</h3>
        </div>
      </div>
      <ol style={{ margin: 0, paddingLeft: 22, fontSize: 15, lineHeight: 1.6, color: KIT.txt }}>
        {code
          ? <li>Le <b>code s’affiche en grand</b>{classeNom ? ` (pour les élèves sans identifiant ; ceux de « ${classeNom} » se connectent comme d’habitude)` : ''}. Vos élèves le tapent sur leur téléphone.</li>
          : <li>Vos élèves de « {classeNom} » se connectent avec leur identifiant.</li>}
        <li>Quand la classe est prête, <b>ouvrez la question 1</b>&nbsp;: tout se pilote ensuite depuis le tableau, avec les boutons sous la question.</li>
      </ol>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" data-passer-tableau onClick={onTableau} disabled={occupe} style={{ ...styleBouton(true, ACCENT), fontSize: 18, padding: '14px 28px', borderRadius: 14, display: 'inline-flex', alignItems: 'center', gap: 10 }}><Pic n="projector" t={24} style={{ '--ia': '#ffc857' }} />Passer au tableau</button>
        <span data-code-resume style={{ fontSize: 15, color: GRIS }}>{code && <>Code <b style={{ color: '#0f172a', fontSize: 19, letterSpacing: '0.05em' }}>{codeLisible(code)}</b> · </>}{nb === 0 ? 'aucun élève connecté pour l’instant' : `${nb} élève${nb > 1 ? 's' : ''} connecté${nb > 1 ? 's' : ''}`}</span>
      </div>
    </section>);
}

function QuestionsDirectInterne({ classe, eleves, chapitre, essai, onEssai, publicEssai, nbFictifs, dejaLanceServeur, classes, essaiPartage }) {
  const A = useMemo(() => (essai ? creerApiEssai({ nb: nbFictifs }) : API_REEL), [essai, nbFictifs]);
  useEffect(() => () => { if (A.arreter) A.arreter(); }, [A]);
  const [seance, setSeance] = useState(undefined), [questions, setQuestions] = useState([]), [focusId, setFocusId] = useState(null), [repBrutes, setReponses] = useState({ qid: null, rows: [] });
  const [erreur, setErreur] = useState(''), [occupe, setOccupe] = useState(false), [projection, setProjection] = useState(false), [diapoCode, setDiapoCode] = useState(false);
  const [essaiFini, setEssaiFini] = useState(false);   // essai mené jusqu'au bout : message de félicitations à la place du lancement
  const [final, setFinal] = useState(null);   // écran de fin : classement projeté une fois la séance terminée
  const [brouillons, setBrouillons] = useState([]), [apercus, setApercus] = useState(() => new Set());
  const [duree, setDuree] = useState(0), [auto, setAuto] = useState(false), [depart, setDepart] = useState({ qid: null, debut: 0 });   // minuteur : durée (s), fermeture automatique, instant d'ouverture vu par cet appareil
  const occupeRef = useRef(false), questionsRef = useRef([]);
  const [titre, setTitre] = useState(() => `Séance du ${new Date().toLocaleDateString('fr-FR')}`);
  const [expressFait, setExpressFait] = useState(false);
  // Chapitre proposé d'office : celui demandé (page de chapitre), sinon le chapitre en cours de la classe, sinon le dernier choisi sur cet appareil
  const lanceurInteractif = useRef(null);
  const [chapExpress, setChapExpress] = useState(() => {
    const enCours = (!essai && (classe?.chapitres || []).find(k => BANQUE_DIRECT[k])) || '';
    if (essai && essaiPartage) return essaiPartage.chapitre;   // lien d'un collègue : son chapitre, ses questions
    return BANQUE_DIRECT[chapitre] ? chapitre : enCours || (BANQUE_DIRECT[lireMemo(MEMO_CHAPITRE)] ? lireMemo(MEMO_CHAPITRE) : CHAPITRE_ESSAI);
  });
  const [mesReponses, setMesReponses] = useState({}), [vusTel, setVusTel] = useState(() => new Set());   // essai : réponses de l'élève 1 (l'enseignant) et corrections déjà lues sur son téléphone
  const classeId = classe.id;
  const sansClasse = !essai && !classeId;            // séance avec code, sans classe (supabase/51) : élèves sans compte uniquement
  const [avecCode, setAvecCode] = useState(!essai);   // code de séance proposé d'office (à décocher si tous les élèves ont un identifiant)
  // Points du programme déjà traités (P0) : gardés dans le navigateur de l'enseignant, par classe et chapitre (ou par chapitre pour une séance avec code sans classe)
  const [points, setPoints] = useState(() => lirePoints(lireMemo, classeId, chapExpress, BANQUE_DIRECT[chapExpress]));
  const [modeComposer, setModeComposer] = useState(false);
  // Dernière séance de la classe sur ce chapitre (P2) : pourcentages par question, jamais un élève. Séance avec code sans classe : ce que ce navigateur a gardé.
  const [histo, setHisto] = useState(null), [inclureRatees, setInclureRatees] = useState(false);
  useEffect(() => {
    let vivant = true;
    if (essai || seance !== null) return undefined;
    if (sansClasse) { Promise.resolve(lireCode(lireMemo, chapExpress)).then(h => { if (vivant) setHisto(h ? { chap: chapExpress, t: h.t, stats: h.stats, poses: [] } : null); }); return () => { vivant = false; }; }
    historiqueClasse(classeId, chapExpress).then(h => { if (vivant) setHisto(h ? { chap: chapExpress, t: h.t, stats: h.stats, poses: h.poses } : null); }).catch(() => { if (vivant) setHisto(null); });
    return () => { vivant = false; };
  }, [essai, sansClasse, classeId, chapExpress, seance]);
  const choisirChapitre = id => { setChapExpress(id); setInclureRatees(false); setHisto(null); };
  const ratees = useMemo(() => moinsReussies(histo?.stats, BANQUE_DIRECT[chapExpress]), [histo, chapExpress]);
  const dejaClasse = useMemo(() => (histo?.poses?.length ? dejaPosees(histo.poses, BANQUE_DIRECT[chapExpress]) : { deja: new Set(), vues: null }), [histo, chapExpress]);
  // Les questions les moins réussies (si la case est cochée), puis le complément de la séance express : jamais une question déjà posée à la classe tant qu'il en reste
  const tirageExpress = B => {
    const rr = inclureRatees && B ? ratees.map(r => r.bq) : [];
    const deja = new Set([...dejaClasse.deja, ...rr.map(q => q.enonce)]);
    return [...rr, ...selectionExpress(B, { n: NB_EXPRESS - rr.length, points, deja, vues: dejaClasse.vues })];
  };
  useEffect(() => { setPoints(lirePoints(lireMemo, classeId, chapExpress, BANQUE_DIRECT[chapExpress])); }, [classeId, chapExpress]);
  const changerPoints = n => { setPoints(n); ecrirePoints(ecrireMemo, classeId, chapExpress, n); };
  const [invites, setInvites] = useState([]);       // élèves sans compte qui ont rejoint avec le code (« Élève 7 »)

  const agir = useCallback(async f => { setErreur(''); setOccupe(true); occupeRef.current = true; try { return await f(); } catch (e) { setErreur(messageErreur(e)); return false; } finally { occupeRef.current = false; setOccupe(false); } }, []);
  useEffect(() => {
    let vivant = true; setSeance(undefined); setQuestions([]); setFocusId(null); setReponses({ qid: null, rows: [] }); setProjection(false); setErreur('');
    (async () => {
      try {
        const s = await A.seanceActive(classeId); const qs = s ? await A.questionsDe(s.id) : [];
        const br = await A.seancesPreparees(classeId).catch(() => []);
        if (vivant) { setSeance(s); setQuestions(qs); setBrouillons(br); }
      }
      catch (e) { if (vivant) { setErreur(messageErreur(e)); setSeance(null); } }
    })();
    return () => { vivant = false; };
  }, [classeId, A]);

  const ouverte = questions.find(q => q.etat === 'ouverte') || null;
  // Quand on passe à une autre question, la carte vient se placer sous la barre d'action
  const dernierFocus = useRef(null);
  useEffect(() => {
    if (!focusId || dernierFocus.current === focusId) return;
    dernierFocus.current = focusId;
    const el = document.getElementById(`question-${focusId}`);
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [focusId]);
  const focus = questions.find(q => q.id === focusId) || ouverte || null;
  const focusIdReel = focus?.id, focusEtat = focus?.etat;
  const codeActif = !!seance?.avec_code && !seance?.preparee;   // séance avec code (supabase/51) : des élèves sans compte peuvent répondre
  const reponses = useMemo(() => (repBrutes.qid === focusIdReel ? repBrutes.rows : []), [repBrutes, focusIdReel]);     // jamais les réponses d'une autre question
  // Les réponses arrivent toutes les 2 s tant que la question est ouverte (une seule lecture si elle est fermée)
  useEffect(() => {
    if (!focusIdReel) return undefined;
    let vivant = true;
    const lire = async () => { if (document.hidden) return; try { const r = await A.reponsesDe(focusIdReel, codeActif); if (vivant) setReponses({ qid: focusIdReel, rows: r }); } catch { /* réseau : on réessaie au prochain tour */ } };
    lire();
    const t = focusEtat === 'ouverte' ? setInterval(lire, 2000) : null;
    return () => { vivant = false; if (t) clearInterval(t); };
  }, [A, focusIdReel, focusEtat, codeActif]);

  // La liste des questions se rafraîchit toutes les 3 s : un second appareil (téléphone) suit la séance et peut la piloter.
  // Si une question vient d'être ouverte depuis un autre appareil, on la suit (et le minuteur démarre ici aussi).
  useEffect(() => { questionsRef.current = questions; }, [questions]);
  const seanceId = seance && !seance.preparee ? seance.id : undefined;   // un brouillon n'a rien à suivre en direct
  const brouillon = !!seance?.preparee;
  // Élèves sans compte : la liste (numéros seulement) se met à jour toutes les 3 s pendant une séance avec code
  useEffect(() => {
    if (!seanceId || !codeActif || !A.invitesDe) { setInvites([]); return undefined; }
    let vivant = true;
    const lire = async () => { if (document.hidden) return; try { const l = await A.invitesDe(seanceId); if (vivant) setInvites(l); } catch { /* au prochain tour */ } };
    lire(); const t = setInterval(lire, 3000);
    return () => { vivant = false; clearInterval(t); };
  }, [A, seanceId, codeActif]);
  // Élèves avec compte réellement connectés (supabase/69) : leur écran signale sa présence toutes les 10 s. Le total « n / N » ne compte que ceux-là (plus ceux qui ont répondu) :
  // si les élèves rejoignent tous avec le code, la classe entière n'est plus comptée. null = script 69 absent (ou essai) : toute la classe, comme avant.
  const [presents, setPresents] = useState(null);
  useEffect(() => {
    if (!seanceId || !A.presentsDe || sansClasse) { setPresents(null); return undefined; }
    let vivant = true;
    const lire = async () => { if (document.hidden) return; const l = await A.presentsDe(seanceId); if (vivant) setPresents(l ? new Set(l) : null); };
    lire(); const t = setInterval(lire, 3000);
    return () => { vivant = false; clearInterval(t); };
  }, [A, seanceId, sansClasse]);
  const elevesConnectes = useMemo(() => {
    if (!presents) return eleves;
    const ont = new Set(reponses.map(r => r.user_id));
    return eleves.filter(e => presents.has(e.user_id) || ont.has(e.user_id));
  }, [eleves, presents, reponses]);
  const tous = useMemo(() => [...elevesConnectes, ...invites.map(i => ({ user_id: i.id, identifiant: `Élève ${i.numero}`, invite: true }))], [elevesConnectes, invites]);
  const ajouterCode = () => agir(async () => { setSeance(await A.majSeance(seance.id, { avec_code: true })); });
  const retirer = id => { if (!window.confirm('Retirer cet élève sans compte de la séance ? Ses réponses seront effacées.')) return; agir(async () => { await A.retirerInvite(id); setInvites(l => l.filter(x => x.id !== id)); }); };
  useEffect(() => {
    if (!seanceId) return undefined;
    let vivant = true;
    const t = setInterval(async () => {
      if (document.hidden || occupeRef.current) return;
      try {
        const qs = await A.questionsDe(seanceId);
        if (!vivant || occupeRef.current) return;
        const avant = questionsRef.current, signe = l => JSON.stringify(l.map(x => [x.id, x.etat, x.maj]));
        if (signe(avant) === signe(qs)) return;
        const nouvelle = qs.find(x => x.etat === 'ouverte'), ancienne = avant.find(x => x.etat === 'ouverte');
        setQuestions(qs);
        if (nouvelle && (!ancienne || ancienne.id !== nouvelle.id)) { setFocusId(nouvelle.id); setDepart({ qid: nouvelle.id, debut: Date.now() }); }
      } catch { /* réseau : au prochain tour */ }
    }, 3000);
    return () => { vivant = false; clearInterval(t); };
  }, [A, seanceId]);

  const basculerDonnee = q => agir(async () => { remplacer(await A.majQuestion(q.id, { donnee_visible: !q.donnee_visible })); });
  const remplacer = row => setQuestions(qs => qs.map(q => (q.id === row.id ? row : q)));
  // « Composer ma séance » : la séance part vide, sauf si la case des questions les moins réussies est cochée
  const ajouterRatees = async s => {
    const rows = [];
    if (!inclureRatees) return rows;
    for (const [i, r] of ratees.entries()) rows.push(await A.ajouterQuestion(s.id, { ...versQuestion(r.bq), ordre: i + 1 }));
    return rows;
  };
  const lancer = () => agir(async () => {
    const s = await A.creerSeance(classeId, titre.trim() || 'Séance', false, avecCode); setSeance(s); setQuestions(await ajouterRatees(s));   // essai compris : l'étape « Choisir » se fait pour de vrai
    if (!essai) marquerDejaLance();
  });
  // Séance faite des seules questions interactives choisies sur leur page (?sim=601) : séance sans question de la banque, lancées ensuite une par une
  const [interactives, setInteractives] = useState(() => (essai ? [] : lireSeanceInteractive().cles.map(c => ACTIVITES.find(a => a.cle === c)).filter(Boolean)));
  const montrerCarte = useCallback(el => el?.scrollIntoView?.({ block: 'center' }), []);   // on arrive de la page des questions : la carte est sous les yeux
  const lancerInteractives = () => agir(async () => {
    ecrireSeanceInteractive({ cles: interactives.map(a => a.cle), faites: [] });
    const s = await A.creerSeance(classeId, 'Questions interactives', false, avecCode); setSeance(s); setQuestions([]); setFocusId(null);
    marquerDejaLance();
  });
  const abandonnerInteractives = () => { oublierSeanceInteractive(); setInteractives([]); };
  const oublierSiLancees = () => { if (lireSeanceInteractive().faites.length) abandonnerInteractives(); };   // fin de séance : la liste a servi
  // « Composer un quiz » : un seul écran pour toute la banque et les interactives ; ouvert d'office en arrivant par « ?sim=40&quiz=1 »
  const [quiz, setQuiz] = useState(() => !essai && new URLSearchParams(window.location.search).has('quiz'));
  const lancerQuiz = (deBanque, cles) => agir(async () => {
    const s = await A.creerSeance(classeId, titre.trim() || 'Quiz', false, avecCode); const rows = [];
    for (const [i, bq] of deBanque.entries()) rows.push(await A.ajouterQuestion(s.id, { ...versQuestion(bq), ordre: i + 1 }));
    ecrireSeanceInteractive({ cles, faites: [] }); setInteractives(cles.map(c => ACTIVITES.find(a => a.cle === c)).filter(Boolean));
    marquerDejaLance(); setSeance(s); setQuestions(rows); setApercus(new Set()); setFocusId(null); setQuiz(false);
  });
  // Séance express : un chapitre, un clic → séance nommée d'après le chapitre, 5 questions variées déjà rangées, prête à ouvrir
  const lancerExpress = () => agir(async () => {
    const B = BANQUE_DIRECT[chapExpress]; if (!B) return;
    if (!essai) noterEvenement('direct_express');
    ecrireMemo(MEMO_CHAPITRE, chapExpress);
    const s = await A.creerSeance(classeId, B.titre, false, avecCode); const rows = [];
    for (const [i, bq] of tirageExpress(B).entries()) rows.push(await A.ajouterQuestion(s.id, { ...versQuestion(bq), ordre: i + 1 }));
    if (!essai) marquerDejaLance();
    setSeance(s); setQuestions(rows); setApercus(new Set()); setFocusId(null); setExpressFait(true);
  });
  // Essai : trois questions faciles, déjà prêtes ; la séance démarre aussitôt
  // Essai : trois questions du chapitre choisi ; la première est déjà au tableau
  const questionsDeLEssai = chap => (essaiPartage && chap === essaiPartage.chapitre ? questionsPartagees(chap, essaiPartage.ids) : questionsEssai(chap));
  const commencerEssai = () => agir(async () => {
    ecrireMemo(MEMO_CHAPITRE, chapExpress);
    const s = await A.creerSeance(classeId, BANQUE_DIRECT[chapExpress]?.titre || 'Séance d’essai', false, false); const rows = [];
    for (const [i, q] of questionsDeLEssai(chapExpress).entries()) rows.push(await A.ajouterQuestion(s.id, { ...q, ordre: i + 1 }));
    setSeance(s); setQuestions(rows); setApercus(new Set()); setFocusId(rows[0]?.id || null); setMesReponses({}); setVusTel(new Set());
    try { document.querySelector('[data-bandeau-essai]')?.scrollIntoView?.({ block: 'start' }); } catch { /* sans défilement */ }
  });
  const repondreVous = (q, rep) => agir(async () => { if (await A.repondreVous(q.id, rep)) { setMesReponses(m => ({ ...m, [q.id]: rep })); setReponses({ qid: q.id, rows: await A.reponsesDe(q.id) }); } });
  const rechargerBrouillons = async () => { try { setBrouillons(await A.seancesPreparees(classeId)); } catch { /* liste conservée */ } };
  const preparer = () => agir(async () => {
    if (!essai) noterEvenement('direct_prepare');
    const s = await A.creerSeance(classeId, titre.trim() || 'Séance', true, avecCode); setSeance(s); setQuestions(await ajouterRatees(s)); setApercus(new Set()); });
  const ouvrirBrouillon = b => agir(async () => { const qs = await A.questionsDe(b.id); setSeance(b); setQuestions(qs); setApercus(new Set()); setFocusId(null); });
  const quitterBrouillon = () => agir(async () => { setSeance(null); setQuestions([]); await rechargerBrouillons(); });
  const lancerBrouillon = b => agir(async () => {
    try { const row = await A.lancerSeance(b.id); const qs = await A.questionsDe(b.id); setSeance(row); setQuestions(qs); setFocusId(null); setApercus(new Set()); }
    catch (e) { throw /une_active|duplicate/.test(e?.message || '') ? new Error(sansClasse ? 'Une séance avec code est déjà en cours : terminez-la avant d’en lancer une autre.' : 'Une séance est déjà en cours dans cette classe : terminez-la avant d’en lancer une autre.') : e; }
  });
  const supprimerBrouillon = b => { if (!window.confirm(`Supprimer la séance préparée « ${b.titre} » et ses questions ?`)) return; agir(async () => { await A.supprimerSeance(b.id); await rechargerBrouillons(); }); };
  const reglerSeance = corps => agir(async () => { setSeance(await A.majSeance(seance.id, corps)); });
  const [vueEleve, setVueEleve] = useState(null);
  const basculerApercu = id => setApercus(a => { const n = new Set(a); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const deplacer = (q, sens) => agir(async () => {
    const i = questions.findIndex(x => x.id === q.id), v = questions[i + sens];
    if (!v || v.etat !== 'prete' || q.etat !== 'prete') return;
    const o1 = q.ordre, o2 = v.ordre === q.ordre ? q.ordre + sens : v.ordre;
    const [a, b] = [await A.majQuestion(q.id, { ordre: o2 }), await A.majQuestion(v.id, { ordre: o1 })];
    setQuestions(qs => qs.map(x => (x.id === a.id ? a : x.id === b.id ? b : x)).sort((x, y) => x.ordre - y.ordre));
  });
  // Séance avec code sans classe : on ne garde, dans CE navigateur, que le pourcentage de réussite de chaque question (aucun élève), pour proposer les moins réussies la prochaine fois
  const statsSeance = async () => { if (essai) return {}; try { return await statsDeSeance(questions, A.reponsesDe); } catch { return {}; } };
  const garderReussites = parChap => { if (!sansClasse || essai) return; try { for (const [chap, st] of Object.entries(parChap)) memoriserCode(ecrireMemo, chap, st); } catch { /* sans mémorisation */ } };
  // « La classe : 72 % de bonnes réponses (dernière séance sur ce chapitre : 58 %) » : un pourcentage pour toute la classe, jamais un nom ; la parenthèse seulement si c'est mieux ou égal
  const phraseDeLaClasse = parChap => {
    const chap = Object.keys(parChap).sort((a, b) => parChap[b].length - parChap[a].length)[0];
    if (!chap) return null;
    return phraseClasse(pctClasse(parChap[chap]), histo && histo.chap === chap ? pctClasse(histo.stats) : null);
  };
  const terminer = () => { if (!window.confirm('Terminer la séance ? Les élèves ne verront plus de question ; leurs étoiles et conseils seront calculés.')) return; agir(async () => { garderReussites(await statsSeance()); await A.terminerSeance(seance.id); if (essai) { marquerEssaiFait(); setEssaiFini(true); } else oublierSiLancees(); setSeance(null); setQuestions([]); setFocusId(null); setProjection(false); }); };
  const terminerEtClasser = () => {
    if (!essai && !window.confirm('Terminer la séance et afficher le classement ? Les élèves verront leur bilan sur leur téléphone.')) return;
    agir(async () => {
      const parChap = await statsSeance(); garderReussites(parChap);
      await A.terminerSeance(seance.id);
      if (essai) marquerEssaiFait(); else { noterEvenement('direct_classement'); oublierSiLancees(); }
      let lignes = []; try { lignes = await A.classementDe(seance.id); } catch { /* classement indisponible : écran de fin sans liste */ }
      setFinal({ lignes: lignes || [], seanceId: seance.id, classe: phraseDeLaClasse(parChap) }); setProjection(false);
    });
  };
  const fermerFinal = () => { if (essai) setEssaiFini(true); setFinal(null); setSeance(null); setQuestions([]); setFocusId(null); setProjection(false); };
  const ajouter = q => agir(async () => { const row = await A.ajouterQuestion(seance.id, { ...q, ordre: Math.max(0, ...questions.map(x => x.ordre)) + 1 }); setQuestions(qs => [...qs, row]); return true; });
  const ajouterBanque = liste => agir(async () => {
    let ordre = Math.max(0, ...questions.map(x => x.ordre)); const rows = [];
    for (const q of liste) { ordre += 1; rows.push(await A.ajouterQuestion(seance.id, { ...q, ordre })); }
    setQuestions(qs => [...qs, ...rows]); return true;
  });
  const changer = (q, etat) => agir(async () => {
    if (etat === 'ouverte' && ouverte && ouverte.id !== q.id) remplacer(await A.majQuestion(ouverte.id, { etat: 'fermee' }));
    remplacer(await A.majQuestion(q.id, { etat })); setFocusId(q.id);
    if (etat === 'ouverte') setDepart({ qid: q.id, debut: Date.now() });
    return true;
  });
  const supprimer = q => { if (!window.confirm('Supprimer cette question ?')) return; agir(async () => { await A.supprimerQuestion(q.id); setQuestions(qs => qs.filter(x => x.id !== q.id)); }); };

  if (seance === undefined) return <p style={{ color: GRIS }}>Chargement…</p>;
  if (!seance && essai) {
    // Essai : un accueil (ce qui va se passer, un bouton), puis à la fin le bravo et le chemin vers une vraie séance
    if (essaiFini) return <><style>{STYLE_ESSAI}</style><FinEssai chapitre={BANQUE_DIRECT[chapExpress]?.titre} prof={publicEssai ? publicEssai.prof : true} nbExpress={essaiPartage && chapExpress === essaiPartage.chapitre ? essaiPartage.ids.length : NB_EXPRESS} onVraie={publicEssai ? publicEssai.versVraie : () => onEssai(false)} libVraie={publicEssai?.libVraie || 'Préparer ma vraie séance'} onRefaire={() => setEssaiFini(false)} /></>;
    return (
      <>
        <style>{STYLE_ESSAI}</style>
        {erreur && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700, margin: '8px 0' }}>{erreur}</div>}
        <AccueilEssai choixChapitre={<><NiveauxEssai banque={BANQUE_DIRECT} valeur={chapExpress} onChoisir={setChapExpress} /><ChoixChapitreBanque banque={BANQUE_DIRECT} valeur={chapExpress} onChoisir={setChapExpress} /></>} nbQuestions={questionsDeLEssai(chapExpress).length} nbEleves={nbFictifs} onCommencer={commencerEssai} occupe={occupe} autre={publicEssai?.autre || { texte: 'Envie d’arrêter ?', lib: 'Revenir à mes séances', fn: () => onEssai(false) }} />
      </>);
  }
  if (!seance && quiz) {
    return <ComposerQuiz interactivesInitiales={interactives.map(a => a.cle)} occupe={occupe} erreur={erreur} onLancer={lancerQuiz} onFermer={() => setQuiz(false)}
      entete={sansClasse ? <span style={{ fontSize: 14, color: GRIS }}>Vos testeurs rejoignent avec un code à 6 chiffres, sans compte.</span>
        : <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14.5 }}><input type="checkbox" checked={avecCode} onChange={e => setAvecCode(e.target.checked)} style={{ width: 20, height: 20, accentColor: ACCENT }}/>Pour « {classe.nom} », et avec un code pour les personnes sans identifiant</label>}/>;
  }
  if (!seance) {
    const B = BANQUE_DIRECT[chapExpress];
    const nbChoisies = B ? tirageExpress(B).length : 0;
    const parPoint = nbParPoint(B), toutLeProgramme = !points.size;
    return (
      <>
      {!sansClasse && <CarteAvantLancer onEssai={() => onEssai(true)} occupe={occupe} dejaServeur={dejaLanceServeur} />}
      {interactives.length > 0 && <section data-seance-interactive ref={montrerCarte} style={{ display: 'grid', gap: 10, maxWidth: 760, marginBottom: 14, padding: 'clamp(14px, 2.6vw, 22px)', background: '#f0fdf4', border: '2px solid #15803d', borderRadius: 18 }}>
        <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 21, color: '#0c1a2e' }}>Vos {interactives.length > 1 ? `${interactives.length} questions interactives` : 'question interactive'}</h3>
        <p style={{ margin: 0, fontSize: 14.5, color: GRIS, lineHeight: 1.45 }}>{sansClasse ? 'Vos élèves rejoignent avec le code à 6 chiffres.' : `Pour « ${classe.nom} »${avecCode ? ', avec un code en plus' : ''}.`} Ouvrez la séance, puis lancez les questions une par une.</p>
        <ol style={{ margin: 0, paddingLeft: 22, fontSize: 14.5, lineHeight: 1.6 }}>
          {interactives.map(a => <li key={a.cle}><b>{a.nom}</b> <span style={{ color: GRIS }}>· {TYPES[a.type]}</span></li>)}
        </ol>
        {erreur && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700 }}>{erreur}</div>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" data-ouvrir-interactives onClick={lancerInteractives} disabled={occupe} style={{ ...styleBouton(true, VERT), minHeight: 48 }}>Ouvrir la séance aux élèves</button>
          <a href={`${import.meta.env.BASE_URL}?sim=601`} style={{ ...styleBouton(false, ACCENT), minHeight: 48, display: 'inline-flex', alignItems: 'center', textDecoration: 'none', boxSizing: 'border-box' }}>Modifier la liste</a>
          <button type="button" onClick={abandonnerInteractives} style={{ ...styleBouton(false, GRIS), minHeight: 48 }}>Abandonner</button>
        </div>
      </section>}
      <button type="button" data-ouvrir-quiz onClick={() => setQuiz(true)} style={{ ...styleBouton(true, VERT), display: 'grid', gap: 3, width: '100%', maxWidth: 760, minHeight: 84, marginBottom: 14, padding: '12px 16px', borderRadius: 16, textAlign: 'left' }}>
        <b style={{ fontSize: 19 }}><Pic n="plus"/>Composer un quiz</b>
        <span style={{ fontSize: 14, fontWeight: 500 }}>Je choisis dans toute la banque, tous niveaux, et je lance.</span>
      </button>
      <section data-express style={{ display: 'grid', gap: 14, maxWidth: 760, padding: 'clamp(14px, 2.6vw, 22px)', background: '#fff', border: `2px solid ${ACCENT}`, borderRadius: 18 }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <span aria-hidden="true" style={{ flex: 'none', width: 52, height: 52, borderRadius: 15, background: '#eaf2fb', color: ACCENT, display: 'grid', placeItems: 'center' }}><Pic n={sansClasse ? 'qr' : 'direct'} t={32} /></span>
          <div>
            <h3 style={{ margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 21, color: '#0c1a2e' }}>{sansClasse ? 'Séance avec code' : `Séance avec « ${classe.nom} »`}</h3>
            <p style={{ margin: '2px 0 0', fontSize: 14.5, color: GRIS, lineHeight: 1.45 }}>{sansClasse ? 'Vos élèves rejoignent avec un code à 6 chiffres, sans compte ni mot de passe.' : 'Vos élèves répondent connectés avec leur identifiant.'}</p>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 6 }}>
          <b style={{ fontSize: 15 }}>Choisissez le chapitre</b>
          <ChoixChapitreBanque banque={BANQUE_DIRECT} valeur={chapExpress} onChoisir={choisirChapitre} />
        </div>
        {B && <fieldset data-points-traites style={{ margin: 0, padding: '10px 12px', border: `1px solid ${KIT.bord}`, borderRadius: 12, display: 'grid', gap: 6, minWidth: 0 }}>
          <legend style={{ fontWeight: 800, fontSize: 15, padding: '0 6px' }}>Points déjà traités en classe</legend>
          <label data-point-tout style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14.5, cursor: 'pointer', fontWeight: 800 }}>
            <input type="checkbox" checked={toutLeProgramme} onChange={() => changerPoints(new Set())} style={{ width: 20, height: 20, marginTop: 1, accentColor: ACCENT, flex: 'none' }} />
            <span>Tout le programme du chapitre</span>
          </label>
          {B.themes.map(([cle, libelle]) => <label key={cle} data-point={cle} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14.5, cursor: 'pointer', lineHeight: 1.4 }}>
            <input type="checkbox" checked={points.has(cle)} onChange={() => changerPoints(basculerPoint(points, cle))} style={{ width: 20, height: 20, marginTop: 1, accentColor: ACCENT, flex: 'none' }} />
            <span>{libelle} <span style={{ color: GRIS }}>({parPoint[cle] || 0})</span></span>
          </label>)}
          <span data-express-explication style={{ color: GRIS, fontSize: 13.5, lineHeight: 1.45 }}>{toutLeProgramme ? 'Cochez les points déjà vus : la séance express ne posera que des questions dessus, et « Composer ma séance » repliera les autres. ' : 'La séance express ne posera que des questions sur les points cochés. '}Ce choix est gardé sur cet ordinateur{sansClasse ? ' pour ce chapitre' : ' pour cette classe et ce chapitre'}.</span>
        </fieldset>}
        {!sansClasse && <label data-avec-code style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14.5, lineHeight: 1.45, cursor: 'pointer' }}>
          <input type="checkbox" checked={avecCode} onChange={e => setAvecCode(e.target.checked)} style={{ width: 20, height: 20, marginTop: 1, accentColor: ACCENT, flex: 'none' }} />
          <span><b>Ouvrir aussi avec un code</b> (affiché en grand au tableau) : les élèves qui n’ont pas leur identifiant rejoignent sans compte (« Élève 7 », sans étoiles ni bilan). Décochez si toute la classe a son identifiant.</span>
        </label>}
        {erreur && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700 }}>{erreur}</div>}
        {ratees.length > 0 && <label data-ratees style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14.5, lineHeight: 1.45, cursor: 'pointer' }}>
          <input type="checkbox" checked={inclureRatees} onChange={e => setInclureRatees(e.target.checked)} style={{ width: 20, height: 20, marginTop: 1, accentColor: ACCENT, flex: 'none' }} />
          <span><b>Inclure les questions les moins réussies de la dernière séance (le {jjmm(histo.t)})</b>{' '}: {ratees.length === 1 ? 'une question réussie' : `${ratees.length} questions réussies`} à moins de {SEUIL_REUSSITE} % ({ratees.map(r => `${r.pct} %`).join(' et ')}). Elles sont ajoutées à la séance ; vous pouvez les retirer une à une.</span>
        </label>}
        <div data-deux-choix style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 12 }}>
          <button type="button" data-composer-ma-seance aria-expanded={modeComposer} onClick={() => setModeComposer(m => !m)} disabled={occupe} style={{ ...styleBouton(false, ACCENT), minHeight: 92, padding: '12px 16px', borderRadius: 14, display: 'grid', gap: 3, alignContent: 'center', textAlign: 'left', border: `2px solid ${ACCENT}` }}>
            <b style={{ fontSize: 17 }}><Pic n="book" />Composer ma séance</b>
            <span style={{ fontSize: 13.5, fontWeight: 500 }}>Je choisis mes questions dans la banque ou j’écris les miennes.</span>
          </button>
          <button type="button" data-lancer-express onClick={lancerExpress} disabled={occupe || !!erreur || !nbChoisies} style={{ ...styleBouton(true, ACCENT), minHeight: 92, padding: '12px 16px', borderRadius: 14, display: 'grid', gap: 3, alignContent: 'center', textAlign: 'left', border: `2px solid ${ACCENT}` }}>
            <b style={{ fontSize: 17 }}><Pic n="play" />Séance express</b>
            <span style={{ fontSize: 13.5, fontWeight: 500 }}>{nbChoisies} question{nbChoisies > 1 ? 's' : ''} tirées {toutLeProgramme ? 'sur tout le chapitre' : 'sur les points cochés'}, prêtes à ouvrir.</span>
          </button>
        </div>
        {sansClasse && <span style={{ fontSize: 13.5, color: GRIS, textAlign: 'center' }}>Le code s’affiche dès le lancement : projetez-le, vos élèves le tapent sur <b>paillasse-virtuelle.fr/direct</b>.</span>}
        {modeComposer && <div data-composer data-direct style={{ display: 'grid', gap: 10, borderTop: `1px solid ${KIT.bord}`, paddingTop: 10 }}>
          <p style={{ margin: 0, color: GRIS, lineHeight: 1.5, fontSize: 14 }}>Vous partez d’une séance vide et vous piochez dans la banque{toutLeProgramme ? '' : ' (les points non cochés y sont repliés, pas cachés)'}, ou vous écrivez vos questions (QCM ou réponse numérique).</p>
          <label style={{ display: 'grid', gap: 4, fontWeight: 700, fontSize: 14 }}>Nom de la séance<input value={titre} onChange={e => setTitre(e.target.value)} maxLength={80} style={champ} /></label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" onClick={lancer} disabled={occupe || !!erreur} style={styleBouton(false, ACCENT)}>Lancer une séance vide</button>
            <button type="button" data-preparer onClick={preparer} disabled={occupe || !!erreur} style={styleBouton(false, ACCENT)}>Préparer sans lancer</button>
          </div>
          <p style={{ margin: 0, color: GRIS, fontSize: 13.5 }}>« Préparer sans lancer » crée une séance que les élèves ne voient pas : vous y ajoutez et relisez les questions depuis chez vous, puis vous la lancez en classe en un clic.</p>
        </div>}
      </section>
      <details data-interactives style={{ maxWidth: 760, margin: '14px 0', border: `1px solid ${KIT.bord}`, borderRadius: 14, background: '#fff', padding: '4px 14px' }}>
        <summary style={{ cursor: 'pointer', fontWeight: 800, color: ACCENT, fontSize: 16, minHeight: 48, display: 'flex', alignItems: 'center' }}><Pic n="pencil"/>Questions interactives : essayer sans élèves</summary>
        <p style={{ margin: '0 0 8px', color: GRIS, fontSize: 14, lineHeight: 1.45 }}>Montrer du doigt, dessiner une courbe, trouver une erreur. <a href={`${import.meta.env.BASE_URL}?sim=601`} style={{ color: ACCENT, fontWeight: 800 }}>Pour les envoyer aux élèves, choisissez-les ici →</a></p>
        <div style={{ paddingBottom: 10 }}><CatalogueInteractif /></div>
      </details>
      <Brouillons liste={brouillons} onOuvrir={ouvrirBrouillon} onLancer={lancerBrouillon} onSupprimer={supprimerBrouillon} occupe={occupe} />
      {!sansClasse && <BilanDirectProf classeId={classeId} classeNom={classe.nom} eleves={eleves} rafraichir={seance} onReutiliser={rechargerBrouillons} autresClasses={(classes || []).filter(c => c.id && c.id !== classeId)} />}
      </>);
  }
  const idx = focus ? questions.findIndex(x => x.id === focus.id) : -1;
  const suivante = idx >= 0 ? questions[idx + 1] : undefined, precedente = idx > 0 ? questions[idx - 1] : undefined;
  // Une seule étape à la fois, dans l'ordre : ouvrir → fermer → corriger → question suivante
  const avancer = !focus ? null
    : focus.etat === 'prete' ? { lib: 'Ouvrir aux élèves', couleur: VERT, fn: () => changer(focus, 'ouverte') }
    : focus.etat === 'ouverte' ? { lib: 'Fermer les réponses', couleur: '#c2410c', fn: () => changer(focus, 'fermee') }
    : focus.etat === 'fermee' ? { lib: 'Afficher la correction', couleur: VERT, fn: () => changer(focus, 'corrigee') }
    : suivante ? { lib: 'Question suivante', couleur: ACCENT, fn: () => setFocusId(suivante.id) }
    : { lib: 'Terminer et montrer le classement', couleur: VERT, fn: terminerEtClasser };
  const secondaire = focus?.etat === 'fermee' ? { lib: 'Rouvrir', fn: () => changer(focus, 'ouverte') } : null;
  // Barre d'action : la prochaine étape, une seule, calculée sur la question en cours
  const point = brouillon ? null : pointDeSeance(questions, focusId);
  const cq = point?.courante, sv = point?.suivante;
  const action = !point ? null
    : cq.etat === 'prete' ? { lib: 'Ouvrir aux élèves', couleur: VERT, fn: () => changer(cq, 'ouverte') }
    : cq.etat === 'ouverte' ? { lib: 'Fermer les réponses', couleur: '#c2410c', fn: () => changer(cq, 'fermee') }
    : cq.etat === 'fermee' ? { lib: 'Afficher la correction', couleur: VERT, fn: () => changer(cq, 'corrigee') }
    : sv ? { lib: `Question suivante : l’ouvrir (${questions.indexOf(sv) + 1}/${point.total})`, couleur: VERT, fn: () => (sv.etat === 'prete' ? changer(sv, 'ouverte') : setFocusId(sv.id)) }
    : { lib: 'Terminer et montrer le classement', couleur: VERT, fn: terminerEtClasser };
  const secondaireBarre = cq?.etat === 'fermee' ? { lib: 'Rouvrir', fn: () => changer(cq, 'ouverte') } : null;
  const toutCorrige = questions.length > 0 && questions.every(x => x.etat === 'corrigee');
  const pasCommence = !brouillon && questions.length > 0 && questions.every(x => x.etat === 'prete');
  // « Passer au tableau » : la projection s'ouvre sur le code (séance avec code), puis la question 1 ; sans code, directement la question 1
  const passerAuTableau = () => { setFocusId(questions[0].id); setDiapoCode(codeActif); setProjection(true); };
  const minuteurObj = q => ({ duree, auto, debut: depart.qid === q.id ? depart.debut : 0, onFin: () => { if (q.etat === 'ouverte') changer(q, 'fermee'); }, reglage: <ReglageMinuteur duree={duree} setDuree={setDuree} auto={auto} setAuto={setAuto} /> });
  if (essai) {
    const qs = focus || cq;
    return (
      <div data-direct>
        <style>{STYLE_ESSAI}</style>
        <BandeauEssai nbEleves={nbFictifs} onQuitter={() => onEssai(false)} libQuitter={publicEssai?.libQuitter} />
        <ConseilEssai etat={final ? 'fin' : qs?.etat} derniere={!suivante} large />
        {erreur && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700, margin: '8px 0' }}>{erreur}</div>}
        <SceneEssai titre={seance.titre} q={qs} occupe={occupe} reponses={reponses} final={final}
          bilan={final ? A.bilanVous() : null} onFinir={fermerFinal}
          avancer={avancer} secondaire={secondaire}
          ma={qs ? mesReponses[qs.id] : null} onRepondre={repondreVous}
          vu={qs ? vusTel.has(qs.id) : false} onContinuerTel={() => qs && setVusTel(v => new Set(v).add(qs.id))}
          tableau={sansCommandes => qs && <Projection integre sansCommandes={sansCommandes} onDonnee={() => basculerDonnee(qs)} q={qs} index={questions.indexOf(qs)} total={questions.length} reponses={reponses} nbEleves={tous.length} onFermer={() => {}} occupe={occupe} avancer={avancer} secondaire={secondaire} onPrec={precedente ? () => setFocusId(precedente.id) : null} onSuiv={suivante ? () => setFocusId(suivante.id) : null} minuteur={minuteurObj(qs)} />} />
      </div>);
  }
  return (
    <div data-direct>
      {essai && <BandeauEssai nbEleves={nbFictifs} onQuitter={() => onEssai(false)} libQuitter={publicEssai?.libQuitter} />}
      {!brouillon && <style>{'[data-signaler],[data-calculatrice-bouton]{display:none!important}'}</style>}
      {/* Séance lancée, rien d'ouvert encore : une seule chose à faire, passer au tableau (le code d'abord, puis la question 1) */}
      {pasCommence && <CarteTableau titre={seance.titre} code={codeActif ? seance.code : null} nb={tous.length} classeNom={sansClasse ? null : classe.nom} onTableau={passerAuTableau} occupe={occupe} />}
      {codeActif && seance.code && !pasCommence && <CarteCode code={seance.code} invites={invites} onRetirer={retirer} occupe={occupe} />}
      {point && !pasCommence && <BarreAction q={cq} rang={point.rang} total={point.total} nbRep={focus && focus.id === cq.id ? reponses.length : 0} nbEleves={tous.length} suivante={sv} action={action} secondaire={secondaireBarre} onProjeter={() => { setFocusId(cq.id); setDiapoCode(false); setProjection(true); }} occupe={occupe} />}
      {brouillon && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        {brouillon
          ? <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <input aria-label="Nom de la séance" defaultValue={seance.titre} maxLength={80} onBlur={e => { const v = e.target.value.trim(); if (v && v !== seance.titre) reglerSeance({ titre: v }); }} style={{ ...champ, fontWeight: 800, fontSize: 16 }} />
              <label style={{ fontSize: 13.5, color: GRIS, display: 'flex', gap: 6, alignItems: 'center' }}>Prévue le<input type="date" defaultValue={seance.prevue_le || ''} onChange={e => reglerSeance({ prevue_le: e.target.value || null })} style={champ} /></label>
            </span>
          : <b style={{ fontSize: 17 }}><Pic n="pin"/>{seance.titre}</b>}
        <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {brouillon
            ? <>
                <button type="button" onClick={quitterBrouillon} disabled={occupe} style={styleBouton(false, GRIS)}>Enregistrer et fermer</button>
                <button type="button" data-lancer-brouillon onClick={() => lancerBrouillon(seance)} disabled={occupe || !questions.length} style={styleBouton(true, VERT)}>Lancer la séance</button>
              </>
            : null}
        </span>
      </div>}
      {brouillon && <p data-mode-preparation style={{ margin: '8px 0 0', padding: '8px 12px', background: '#fef3c7', borderRadius: 10, fontSize: 14, color: '#78350f' }}><b>Séance en préparation</b> : les élèves ne la voient pas. Tout est enregistré automatiquement ; relisez chaque question avec « Voir la réponse et le corrigé », puis lancez la séance en classe.</p>}
      {!brouillon && !essai && !sansClasse && !codeActif && <p style={{ margin: '6px 0 0', fontSize: 13.5 }}><button type="button" data-ajouter-code onClick={ajouterCode} disabled={occupe} style={stylePetitBouton(false, ACCENT)}>Des élèves sans identifiant ? Ajouter un code</button></p>}
      {erreur && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700, margin: '8px 0' }}>{erreur}</div>}

      <ol style={{ listStyle: 'none', padding: 0, margin: '12px 0', display: 'grid', gap: 8 }}>
        {questions.map((q, i) => {
          const [lib, fg, bg] = ETATS[q.etat];
          return (
            <li key={q.id} id={`question-${q.id}`} style={{ ...styleBoite, scrollMarginTop: 120, padding: '10px 14px', border: focus?.id === q.id ? `2px solid ${ACCENT}` : `1px solid ${KIT.bord}` }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <b>{i + 1}.</b>
                <div style={{ flex: '1 1 260px', minWidth: 0 }}><TexteDirect t={q.enonce} />{q.donnee && <div style={{ fontSize: 13, color: '#1d4ed8' }}>Formule : <TexteDirect t={q.donnee} /> <i>({q.donnee_visible || q.etat === 'corrigee' ? 'visible par les élèves' : 'masquée'})</i></div>}<div style={{ fontSize: 13, color: GRIS, marginTop: 2 }}>{q.type === 'num' ? <><Pic n="abacus"/>Calcul · </> : <><Pic n="chat"/>Qualitative · </>}{q.figure ? 'Avec schéma · ' : ''}{q.type === 'qcm' ? `QCM · ${q.choix.length} propositions` : `Numérique · attendue ${ecrireNombre(q.attendue)}${q.unite ? ` ${q.unite}` : ''} ± ${ecrireNombre(q.tol_rel * 100)} %`}</div></div>
                <span style={{ padding: '2px 10px', borderRadius: 10, fontWeight: 800, fontSize: 13, color: fg, background: bg }}>{lib}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                <button type="button" data-apercu-eleve onClick={() => setVueEleve({ liste: questions, i })} style={stylePetitBouton(false, ACCENT)}><Pic n="phone"/>{essai ? 'Voir l’écran d’un élève' : 'Voir comme les élèves'}</button>
                <button type="button" data-apercu onClick={() => basculerApercu(q.id)} aria-expanded={apercus.has(q.id)} style={stylePetitBouton(false, GRIS)}>{apercus.has(q.id) ? 'Masquer la réponse' : 'Voir la réponse et le corrigé'}</button>
                {q.etat === 'prete' && !essai && <>
                  <button type="button" onClick={() => deplacer(q, -1)} disabled={occupe || i === 0 || questions[i - 1]?.etat !== 'prete'} aria-label="Monter la question" style={stylePetitBouton(false, GRIS)}>↑</button>
                  <button type="button" onClick={() => deplacer(q, 1)} disabled={occupe || i === questions.length - 1} aria-label="Descendre la question" style={stylePetitBouton(false, GRIS)}>↓</button>
                </>}
                {q.etat !== 'prete' && focus?.id !== q.id && !essai && <button type="button" onClick={() => setFocusId(q.id)} style={stylePetitBouton(false, GRIS)}>Voir les réponses</button>}
                {q.etat === 'prete' && !essai && <button type="button" onClick={() => supprimer(q)} disabled={occupe} style={stylePetitBouton(false, '#b91c1c')}>Supprimer</button>}
              </div>
              {apercus.has(q.id) && <ApercuQuestion q={q} />}
              {focus?.id === q.id && q.etat !== 'prete' && <Pilotage q={q} reponses={reponses} eleves={tous} onDonnee={() => basculerDonnee(q)} occupe={occupe} />}
            </li>);
        })}
      </ol>
      {!questions.length && !interactives.length && <p style={{ color: GRIS }}>Aucune question pour l’instant : piochez dans la banque ou ajoutez-en une ci-dessous.</p>}
      {/* Ajouter des questions : replié tant que la séance en a déjà (séance express), pour garder l'écran lisible */}
      {!essai && seanceId && <PariDirectProf key={seanceId} seanceId={seanceId} lanceurRef={lanceurInteractif} />}
      {!essai && <details data-ajouter-questions open={(!questions.length && !interactives.length) || undefined} style={{ margin: '4px 0 0' }}>
        <summary style={{ cursor: 'pointer', fontWeight: 800, color: ACCENT, fontSize: 15, padding: '8px 0' }}><Pic n="plus"/>Ajouter des questions (banque ou les vôtres)</summary>
        <BanqueDirect onLancerInteractif={essai ? undefined : cle => lanceurInteractif.current?.(cle)} chapitreInitial={expressFait ? chapExpress : chapitre} points={points} chapitrePoints={chapExpress} onAjouter={ajouterBanque} dejaPresentes={new Set(questions.map(x => x.enonce))} occupe={occupe} />
        <FormQuestion onAjouter={ajouter} occupe={occupe} />
      </details>}
      {!brouillon && (
        <section data-fin-seance style={{ margin: '18px 0 0', padding: '14px 16px', border: `1px solid ${KIT.bord}`, borderRadius: 14, background: '#fff', display: 'grid', gap: 10 }}>
          <b style={{ fontSize: 15.5 }}>Fin de la séance</b>
          <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" data-terminer-classement onClick={terminerEtClasser} disabled={occupe || (essai && !questions.length)} style={styleBouton(toutCorrige, VERT)}>Terminer et montrer le classement</button>
            <button type="button" onClick={terminer} disabled={occupe} style={styleBouton(false, '#b91c1c')}>Terminer sans classement</button>
          </span>
          <details data-aide-seance>
            <summary style={{ cursor: 'pointer', fontWeight: 700, color: ACCENT, fontSize: 14 }}>Conseils pendant la séance</summary>
            <ul style={{ margin: '8px 0 0', paddingLeft: 20, color: GRIS, fontSize: 13.5, lineHeight: 1.55 }}>
              <li>{sansClasse ? 'Les élèves qui ont tapé le code voient la question dès que vous l’ouvrez.' : `Les élèves de « ${classe.nom} » connectés${codeActif ? ' et ceux qui ont tapé le code' : ''} voient la question dès que vous l’ouvrez.`} Une question corrigée ne peut plus changer.</li>
              <li data-astuce-telephone>Ouvrez aussi cette page sur votre téléphone (même compte)&nbsp;: vous y voyez <b>qui a répondu</b> pendant que la projection reste anonyme, et vous pouvez y ouvrir, fermer et corriger.</li>
              <li>Au tableau&nbsp;: flèche → ou espace pour l’étape suivante (une télécommande de présentation marche aussi), C pour masquer les boutons, Échap pour revenir ici. Le minuteur se règle sous la question.</li>
            </ul>
          </details>
        </section>)}
      {final && createPortal(
        <div data-fin-classement role="dialog" aria-modal="true" aria-label="Classement de la séance" style={{ position: 'fixed', inset: 0, zIndex: 100001, background: '#fff', color: '#0f172a', overflow: 'auto', padding: 'clamp(24px, calc(5 * var(--ph, 1vh)), 72px) clamp(24px, calc(5 * var(--pw, 1vw)), 80px)', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24 }}>
          <div style={{ maxWidth: 900, width: '100%', margin: '0 auto' }}>
            <div style={{ fontSize: 'clamp(20px, calc(2.2 * var(--pw, 1vw)), 30px)', fontWeight: 800, color: GRIS, marginBottom: 14 }}>{essai ? 'Fin de la séance : voici ce que verrait la classe' : 'Séance terminée : bravo à toute la classe !'}</div>
            {final.lignes.length > 0
              ? (essai || !classeId ? <ClassementDirect lignes={final.lignes} gros /> : <ClassementDirectTitres lignes={final.lignes} classeId={classeId} seanceId={final.seanceId} gros />)
              : <p style={{ fontSize: 'clamp(20px, calc(2.4 * var(--pw, 1vw)), 32px)', color: GRIS }}>Aucun classement à afficher : aucun élève n’a répondu.</p>}
            {final.classe && <p data-progres-classe style={{ margin: '18px 0 0', fontSize: 'clamp(18px, calc(2 * var(--pw, 1vw)), 28px)', fontWeight: 800, color: '#14532d' }}>{final.classe}</p>}
          </div>
          <button type="button" onClick={fermerFinal} style={{ position: 'fixed', right: 14, bottom: 14, ...styleBouton(true, ACCENT), fontSize: 18, padding: '10px 22px' }}>{essai ? 'Continuer' : 'Fermer et revenir au bilan'}</button>
        </div>, document.body)}
      {vueEleve && <ApercuEleveDirect liste={questions} debut={vueEleve.i} onFermer={() => setVueEleve(null)} />}
      {projection && focus && <Projection diapoCode={diapoCode && codeActif ? { code: seance.code, nb: invites.length } : null} onDonnee={() => basculerDonnee(focus)} q={focus} index={idx} total={questions.length} reponses={reponses} nbEleves={tous.length} code={codeActif ? seance.code : null} onFermer={() => { setProjection(false); setDiapoCode(false); }} occupe={occupe} avancer={diapoCode && codeActif ? { lib: focus.etat === 'prete' ? `Ouvrir la question ${idx + 1}` : `Revenir à la question ${idx + 1}`, couleur: focus.etat === 'prete' ? VERT : ACCENT, fn: () => { setDiapoCode(false); if (focus.etat === 'prete') changer(focus, 'ouverte'); } } : avancer} secondaire={diapoCode ? null : secondaire} onPrec={diapoCode ? null : precedente ? () => setFocusId(precedente.id) : codeActif ? () => setDiapoCode(true) : null} onSuiv={diapoCode ? () => setDiapoCode(false) : suivante ? () => setFocusId(suivante.id) : null} minuteur={{ duree, auto, debut: depart.qid === focus.id ? depart.debut : 0, onFin: () => { if (focus.etat === 'ouverte') changer(focus, 'fermee'); }, reglage: <ReglageMinuteur duree={duree} setDuree={setDuree} auto={auto} setAuto={setAuto} /> }} />}
    </div>);
}

// Point d'entrée : séance réelle, ou séance d'essai (élèves fictifs, rien d'enregistré) choisie depuis la carte « Avant votre première séance »
// dejaLanceServeur : le compte a déjà lancé une vraie séance (défi « direct_lance » du serveur) : l'aide « Avant votre première séance » se réduit, quel que soit l'appareil
export function QuestionsDirectProf({ classe, eleves, chapitre, essaiPublic, dejaLanceServeur, classes, essaiPartage }) {
  // essaiPublic : page ouverte à tous (sans compte) : la séance d'essai est la seule possible ; « quitter » et « vraie séance » mènent ailleurs (voir EssaiDirect.jsx)
  // « Y aller » du défi « Essayer sans élèves » : l'essai démarre directement
  const [essai, setEssai] = useState(() => { if (essaiPublic) return true; try { const v = window.sessionStorage.getItem('direct-essai-auto') === '1'; window.sessionStorage.removeItem('direct-essai-auto'); if (v) noterEvenement('direct_essai'); return v; } catch { return false; } });
  const regler = v => { if (essaiPublic && !v) { essaiPublic.sortir(); return; } if (v && !essaiPublic) noterEvenement('direct_essai'); setEssai(v); };
  const nbFictifs = NB_ELEVES_ESSAI;   // taille de la classe fictive (réglable avant de lancer l'essai)
  const fictifs = useMemo(() => elevesFictifs(nbFictifs), [nbFictifs]);
  return <QuestionsDirectInterne key={essai ? 'essai' : 'reel'} classe={classe} eleves={essai ? fictifs : eleves} chapitre={essai ? undefined : chapitre} essai={essai} onEssai={regler} publicEssai={essaiPublic} nbFictifs={nbFictifs} dejaLanceServeur={dejaLanceServeur} classes={classes} essaiPartage={essaiPublic ? essaiPartage : undefined} />;
}
