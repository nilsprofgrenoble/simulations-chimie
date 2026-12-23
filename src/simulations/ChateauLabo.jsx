import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useMemo, useRef, useEffect } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE, Formule, VoirCorrection, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./chateauLaboModele";
import { useMesuresArduino } from "./chateauLaboMesures";
import { SceneCuve, GrapheBanc, StyleChateau, SvgTorCuve, SvgComparer, SvgPentes } from "./ChateauLaboScene";
import { useEtroit } from "./exploAnim";
import { reduitMouvement } from "./hookHorloge";

// ====================================================
// SIM 435 — « Le château d'eau du labo : modèle et mesure » (terminale STL, SPCL, Systèmes et procédés, chapitre Régulation).
//  « La paillasse jumelle » : la courbe h(t) MESURÉE sur le vrai château d'eau du TP (page « Arduino en direct », bouton « Comparer à un modèle »)
//  s'affiche en direct par-dessus la courbe du MODÈLE ; l'élève choisit le modèle de sortie et règle les paramètres à la main (aucun ajustement
//  automatique). Sans carte : mesures de démonstration (un poste simulé, calé sur un enregistrement réel du TP) ou fichier CSV de la page.
//  Le modèle est celui de la RÉGULATION : débits constants (pompe Q_p, robinet Q_s), S·dh/dt = Q_p·u − Q_s, commande tout ou rien.
//  (Vidange de Torricelli et hauteur d'équilibre retirées à la demande de Nils, 16 déc. 2026 : hors sujet ici, relèvent du transport des fluides.)
//  Parcours 1 « Le modèle de la régulation » : pentes de descente et de montée → Q_s puis Q_p, modèle réglé, cycles comparés.
//  Parcours 2 « Les seuils » : seuils écartés, robinet plus ouvert, un seul seuil.
//  Capacités visées (jamais affichées) : tracer et exploiter l'évolution temporelle des grandeurs utiles pour des régulations TOR à un et deux seuils ;
//  relation entre débit volumique et vitesse d'écoulement, conservation du débit (transport des fluides) ; estimer la hauteur de liquide dans un
//  réservoir (mesure de pression).
//  Le modèle (chateauLaboModele.js) n'est jamais la source des exercices (leçon de SAPP919).
// ====================================================
const NB = M.NB, nb = M.nbf, COUL = M.COUL;
const SIM_ID = 435, CLE_B = 'chateau-banc-v2';
declarerDefis(SIM_ID, [['poste', 'Retrouver les débits d’un poste']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const DEMO = M.essaisDemo();
const INIT = { source: 'demo', essai: 0, t0: 0, duree: 0, vue: 'h', outil: 'lire', ecart: null, voirEcart: false,
  S: M.DEFAUT.S, Qp: 60, sortie: 'constant', k: M.DEFAUT.k, Q0: 30, hR: 0, robinet: true, commande: 'tor', bas: 19, haut: 20, h0: 18 };
const TOUT = new Set(['scene', 'graphe', 'source', 'essai', 'origine', 'ecart', 'duree', 'commande', 'Qp', 'Q0', 'seuils', 'S', 'ecartMoyen', 'lecture']);
const DUREES = [[0, 'jusqu’à la fin'], [120, '2 min'], [300, '5 min'], [600, '10 min'], [900, '15 min'], [1200, '20 min'], [1800, '30 min']];
const tpDeLUrl = () => { try { return new URLSearchParams(window.location.search).get('tp') || ''; } catch { return ''; } };

// ---------- données à comparer : source → série de mesures de l'essai choisi ----------
function useDonnees(B, live, fichier) {
  return useMemo(() => {
    const src = B.source === 'carte' ? (live.essais.length ? { titres: live.titres, essais: live.essais } : null)
      : B.source === 'fichier' ? fichier : { titres: M.TITRES_DEMO, essais: DEMO };
    if (!src || !src.essais || !src.essais.length) return { src, serie: null, manque: B.source === 'carte' ? 'attente' : 'vide' };
    const col = M.colonnes(src.titres);
    if (col.h < 0) return { src, serie: null, manque: 'sansH' };
    const i = B.essai < 0 ? src.essais.length - 1 : Math.max(0, Math.min(src.essais.length - 1, B.essai));   // −1 : le dernier essai (celui en cours)
    const serie = M.serieDepuis(src.essais[i], col);
    return { src, serie: serie.t.length ? serie : null, i, manque: serie.t.length ? null : 'vide' };
  }, [B.source, B.essai, live.essais, live.titres, fichier]);
}
// mesure à l'instant t (dans l'essai) : indice du point le plus proche
const indiceA = (serie, t) => { let best = 0, d = Infinity; for (let i = 0; i < serie.t.length; i++) { const e = Math.abs(serie.t[i] - t); if (e < d) { d = e; best = i; } if (serie.t[i] > t && e > d) break; } return best; };
const paramsDe = B => ({ S: M.borne(B.S, M.BORNES.S), Qp: B.Qp, sortie: 'constant', Q0: B.Q0, hR: 0, robinet: B.Q0 > 0 });   // débits constants (modèle de la régulation)
function calculer(B, serie) {
  const p = paramsDe(B);
  const tFin = serie ? serie.t[serie.t.length - 1] : 0;
  const t0 = serie ? Math.max(serie.t[0], Math.min(tFin, B.t0)) : 0;
  const duree = B.duree || (serie ? Math.max(60, tFin - t0) : 900);
  const h0 = serie ? serie.h[indiceA(serie, t0)] : B.h0;
  const u0 = serie ? serie.u[indiceA(serie, t0)] : null;
  const modele = M.simuler(p, { h0, duree: Math.min(duree, 4000), commande: B.commande, bas: B.bas, haut: B.haut, u0, strict: true });
  let em = NaN;
  if (serie) { const tm = [], hm = []; serie.t.forEach((t, i) => { const r = t - t0; if (r >= 0 && r <= duree) { tm.push(r); hm.push(serie.h[i]); } }); em = M.ecartMoyen(modele, tm, hm); }
  return { p, t0, duree, h0, modele, em };
}

// ---------- petits réglages ----------
function Reglage({ nom, valeur, onChange, min, max, pas, unite, dec = 1, couleur = COUL.mod, aide }) {
  const v = Number.isFinite(valeur) ? valeur : min;
  const fixe = x => onChange(Math.round(Math.min(max, Math.max(min, x)) / pas) * pas);
  const pb = { ...stylePetitBouton(false, '#334155'), minWidth: 44, minHeight: 40, fontSize: 18, padding: '2px 8px' };
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, fontSize: 14, color: KIT.txt2, fontWeight: 700 }}>
        <span>{indicesProfond(nom)}</span><span style={{ color: KIT.txt, fontFamily: 'ui-monospace, monospace' }}>{nb(v, dec)}{NB}{unite}</span></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <button type="button" onClick={() => fixe(v - pas)} aria-label={`Diminuer ${typeof nom === 'string' ? nom : ''}`} style={pb}>−</button>
        <input type="range" min={min} max={max} step={pas} value={v} onChange={e => fixe(Number(e.target.value))} aria-label={typeof nom === 'string' ? nom : 'réglage'} style={{ flex: 1, minWidth: 0, minHeight: 34, accentColor: couleur }}/>
        <button type="button" onClick={() => fixe(v + pas)} aria-label={`Augmenter ${typeof nom === 'string' ? nom : ''}`} style={pb}>+</button>
      </div>
      {aide && <div style={{ fontSize: 12.5, color: KIT.txt2, lineHeight: 1.4 }}>{aide}</div>}
    </div>);
}
function Segment({ titre, valeur, options, onChange }) {
  return (
    <div style={{ marginBottom: 8 }}>
      {titre && <div style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 3 }}>{avecIndices(titre)}</div>}
      <div role="group" aria-label={titre} style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
        {options.map(([v, l, off]) => <button key={String(v)} type="button" disabled={!!off} onClick={() => onChange(v)} aria-pressed={valeur === v}
          style={{ ...stylePetitBouton(valeur === v, '#0f766e'), minHeight: 40, opacity: off ? 0.45 : 1 }}>{avecIndices(l)}</button>)}
      </div>
    </div>);
}

// ---------- bandeau d'état des mesures de la carte ----------
function EtatCarte({ live }) {
  if (live.statut === 'aucun') return null;
  const direct = live.statut === 'direct';
  const demo = live.carte === 'demo';
  return (
    <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: '8px 12px', borderRadius: 12, marginBottom: 8,
      background: direct ? '#ecfdf5' : '#fff7ed', border: `2px solid ${direct ? '#16a34a' : '#f59e0b'}`, fontSize: 15, fontWeight: 700, color: direct ? '#166534' : '#9a3412' }}>
      <span aria-hidden="true" style={{ width: 14, height: 14, borderRadius: 7, background: direct ? '#16a34a' : '#f59e0b', boxShadow: direct ? '0 0 0 4px #bbf7d0' : 'none' }}/>
      {direct ? (live.pause ? 'Carte connectée : mesures en pause (cliquez sur « Reprendre » dans la page Arduino)'
        : demo ? 'Page Arduino en démonstration : mesures simulées en direct' : live.carte === 'carte' ? 'Carte connectée : mesures en direct' : 'Page Arduino ouverte : carte non branchée')
        : <>Mesures arrêtées. <a href={`${import.meta.env.BASE_URL || '/'}arduino-direct.html?tp=chateau`} target="paillasse-arduino" style={{ color: '#9a3412' }}>Rouvrez la page Arduino</a></>}
      <span style={{ fontWeight: 400, fontSize: 13.5, color: KIT.txt2 }}>{live.essais.reduce((s, e) => s + e.lignes.length, 0)} mesures reçues{live.essais.length > 1 ? ` en ${live.essais.length} essais` : ''}</span>
    </div>);
}

// ---------- le banc de comparaison : graphique + panneaux (vis : éléments visibles) ----------
function Banc({ B, setB, D, R, live, vis = TOUT, setFichier, tCur = null, etroit, masquerMesures = false, extra = null, pulse = false, rendu = null }) {
  const v = k => vis.has(k);
  const maj = patch => setB(b => ({ ...b, ...patch }));
  const { serie } = D;
  const nEss = D.src && D.src.essais ? D.src.essais.length : 0;
  const lireFichier = ev => {
    const f = ev.target.files && ev.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { const d = M.lireFichier(String(r.result)); setFichier(d); maj({ source: 'fichier', essai: 0, t0: 0, ecart: null }); };
    r.readAsText(f);
    ev.target.value = '';
  };
  const message = D.manque === 'attente' ? (live.statut === 'aucun' ? 'En attente des mesures de la page Arduino… (gardez-la ouverte, carte branchée)' : 'La page Arduino n’a encore aucune mesure.')
    : D.manque === 'sansH' ? 'Les mesures reçues n’ont pas de colonne « h » : téléversez le programme 2 (régulation), dont la ligne de titres contient h (cm).'
    : D.manque === 'vide' ? 'Aucune mesure dans cet essai.' : null;
  const panneauMesures = indicesProfond((v('source') || v('essai') || v('origine') || v('ecart') || v('vue') || v('duree')) && (
    <div style={{ ...styleBoite, padding: 10 }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>Les mesures</div>
      {v('source') && <Segment titre="Source" valeur={B.source} onChange={s => maj({ source: s, essai: s === 'carte' ? -1 : 0, t0: 0, ecart: null })}
        options={[['carte', 'Carte (en direct)', live.statut === 'aucun' && !live.essais.length], ['demo', 'Démonstration'], ...(B.source === 'fichier' ? [['fichier', 'Fichier']] : [])]}/>}
      {v('source') && <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13.5, color: KIT.txt2, cursor: 'pointer', marginBottom: 8 }}>
        <span style={{ ...stylePetitBouton(false, '#334155'), display: 'inline-block' }}>Ouvrir un fichier de mesures (CSV de la page Arduino)…</span>
        <input type="file" accept=".csv,.txt,text/csv,text/plain" onChange={lireFichier} style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }}/></label>}
      {v('essai') && nEss > 1 && <label style={{ display: 'block', marginBottom: 8 }}><span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Essai</span>
        <select value={D.i ?? 0} onChange={e => maj({ essai: Number(e.target.value), t0: 0, ecart: null })} style={{ width: '100%', minHeight: 42, fontSize: 14.5, borderRadius: 8, border: `1px solid ${KIT.bord}`, padding: '4px 8px' }}>
          {D.src.essais.map((e, i) => <option key={i} value={i}>{e.nom || `Essai ${i + 1}`} ({e.lignes.length} mesures)</option>)}</select></label>}
      {(v('origine') || v('ecart')) && <Segment titre="Sur le graphique, un clic sert à…" valeur={B.outil} onChange={o => maj({ outil: o })}
        options={[['lire', 'Lire une valeur'], ...(v('origine') ? [['origine', 'Placer l’origine des temps']] : []), ...(v('ecart') ? [['ecart', 'Mesurer un écart (A puis B)']] : [])]}/>}
      {B.outil === 'origine' && v('origine') && <div style={{ fontSize: 13, color: KIT.txt2, marginBottom: 6 }}>Cliquez sur le point mesuré qui marque le début de la phase étudiée : il devient t = 0 pour le modèle, qui part de la hauteur mesurée à cet instant.</div>}
      {B.outil === 'ecart' && v('ecart') && <div style={{ fontSize: 13, color: KIT.txt2, marginBottom: 6 }}>Cliquez sur un premier point mesuré (A), puis sur un second (B) : la boîte donne Δt et Δh entre les deux.</div>}
      {v('duree') && <label style={{ display: 'block', marginBottom: 8 }}><span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Durée affichée après l’origine</span>
        <select value={B.duree} onChange={e => maj({ duree: Number(e.target.value) })} style={{ width: '100%', minHeight: 42, fontSize: 14.5, borderRadius: 8, border: `1px solid ${KIT.bord}`, padding: '4px 8px' }}>
          {DUREES.map(([d, l]) => <option key={d} value={d}>{l}</option>)}</select></label>}
    </div>));
  const torOk = B.bas <= B.haut;
  const panneauModele = indicesProfond(
    <div style={{ ...styleBoite, padding: 10 }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: COUL.mod, marginBottom: 6 }}>Le modèle : S·frac(dh|dt) = Q_p·u − Q_s</div>
      {v('commande') && <label style={{ display: 'block', marginBottom: 8 }}><span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Pompe du modèle (u = 1 en marche, 0 arrêtée)</span>
        <select value={B.commande} onChange={e => maj({ commande: e.target.value })} style={{ width: '100%', minHeight: 42, fontSize: 14.5, borderRadius: 8, border: `1px solid ${KIT.bord}`, padding: '4px 8px' }}>
          <option value="arret">arrêtée</option><option value="marche">en marche</option>
          <option value="tor">tout ou rien, avec les seuils du modèle</option></select></label>}
      {v('seuils') && B.commande === 'tor' && <>
        <Reglage nom="Seuil bas" valeur={B.bas} onChange={x => maj({ bas: Math.min(x, B.haut) })} min={1} max={34} pas={0.5} unite="cm" couleur={COUL.bas}/>
        <Reglage nom="Seuil haut" valeur={B.haut} onChange={x => maj({ haut: Math.max(x, B.bas) })} min={1} max={34} pas={0.5} unite="cm" couleur={COUL.haut}
          aide={torOk && B.bas === B.haut ? 'Un seul seuil : seuil bas = seuil haut.' : null}/>
      </>}
      {v('Qp') && <Reglage nom="Q_p : débit de la pompe" valeur={B.Qp} onChange={x => maj({ Qp: x })} min={1} max={150} pas={0.5} unite="mL/s"/>}
      {v('Q0') && <Reglage nom="Q_s : débit qui sort par le robinet" valeur={B.Q0} onChange={x => maj({ Q0: x })} min={0} max={150} pas={0.5} unite="mL/s"
        aide="Robinet ouvert pendant toute la régulation ; 0 : robinet fermé."/>}
      {v('S') && <Reglage nom="S : section de la cuve" valeur={B.S} onChange={x => maj({ S: x })} min={100} max={1500} pas={5} unite="cm²" dec={0} couleur="#0f766e"
        aide="Mesurez la cuve à la règle : longueur × largeur intérieures (démonstration : 20 cm × 20 cm)."/>}
      {!serie && v('graphe') && <Reglage nom="h au départ" valeur={B.h0} onChange={x => maj({ h0: x })} min={0} max={34} pas={0.5} unite="cm" couleur="#0f766e"/>}
      {extra}
    </div>);
  const lignesInfo = [];
  if (serie && Number.isFinite(R.h0)) lignesInfo.push(`Le modèle part de h = ${nb(R.h0, 2)} cm, la hauteur mesurée à l’origine.`);
  const blocGraphe = v('graphe') && (
    <div style={{ ...styleBoite, padding: 6 }}>
      {message && <div style={{ fontSize: 14.5, color: '#9a3412', fontWeight: 700, margin: '4px 8px 6px' }}>{message}</div>}
      <GrapheBanc serie={serie} t0={R.t0} modele={R.modele} duree={R.duree} vue={B.vue} outil={B.outil}
        onOrigine={t => maj({ t0: t, outil: 'lire', ecart: null, origineMise: true })} ecart={B.ecart} onEcart={e => maj({ ecart: e })}
        tCur={tCur} seuilsModele={B.commande === 'tor' ? [B.bas, B.haut] : null}
        masquerMesures={masquerMesures} etroit={etroit} pulse={pulse}/>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', margin: '4px 8px', fontSize: 13.5, color: KIT.txt2 }}>
        {lignesInfo.map((l, i) => <span key={i}>{l}</span>)}
        {v('ecartMoyen') && serie && <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
          <input type="checkbox" checked={B.voirEcart} onChange={e => maj({ voirEcart: e.target.checked })} style={{ width: 18, height: 18 }}/>Afficher l’écart moyen modèle–mesure</label>}
        {v('ecartMoyen') && B.voirEcart && Number.isFinite(R.em) && <strong style={{ color: KIT.txt }}>écart moyen : {nb(R.em, 2)}{NB}cm</strong>}
      </div>
    </div>);
  // parcours guidé : le graphique et les panneaux sont rendus séparément (au téléphone, le graphique reste collé en bas de l'écran pendant les réglages)
  if (rendu === 'graphe') return blocGraphe || null;
  if (rendu === 'panneaux') return <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>{panneauMesures}{panneauModele}</div>;
  return (
    <div className="chl-banc">
      <div className="chl-g">{blocGraphe}{panneauMesures}</div>
      <div className="chl-d">{panneauModele}</div>
    </div>);
}

// ---------- animation : instant du modèle dans la cuve ----------
function useAnim(duree) {
  const [st, setSt] = useState({ t: 0, joue: false, vit: 30 });
  useEffect(() => {
    if (!st.joue) return undefined;
    let raf = 0, der = performance.now();
    const pas = now => { const dt = Math.min(0.05, (now - der) / 1000); der = now; setSt(s => { const t = Math.min(duree, s.t + dt * s.vit); return { ...s, t, joue: t < duree }; }); raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [st.joue, duree]);
  return { ...st, t: Math.min(st.t, duree), lancer: () => setSt(s => ({ ...s, t: s.t >= duree - 1e-6 ? 0 : s.t, joue: !reduitMouvement() })), pause: () => setSt(s => ({ ...s, joue: false })), setT: t => setSt(s => ({ ...s, t, joue: false })), setVit: vit => setSt(s => ({ ...s, vit })) };
}
const valeurModele = (mod, t) => { const n = mod.t.length; if (!n) return { h: 0, u: 0 }; const i = Math.max(0, Math.min(n - 1, Math.round(t / (mod.t[1] - mod.t[0] || 1)))); return { h: mod.h[i], u: mod.u[i] }; };
function SceneAnimee({ B, R, A, live, D }) {
  const mv = valeurModele(R.modele, A.t);
  const enDirect = B.source === 'carte' && live.statut === 'direct' && D.serie && !A.joue && A.t === 0;
  const n = D.serie ? D.serie.t.length : 0;
  const h = enDirect ? D.serie.h[n - 1] : mv.h, u = enDirect ? D.serie.u[n - 1] === 1 : mv.u === 1;
  const p = R.p, qs = M.debitSortie(h, p);
  const hMes = D.serie && !enDirect ? (() => { const tt = R.t0 + A.t; if (tt > D.serie.t[n - 1]) return null; return D.serie.h[indiceA(D.serie, tt)]; })() : null;
  return (
    <div style={{ ...styleBoite, padding: 6 }}>
      <SceneCuve h={h} u={u ? 1 : 0} robinet={enDirect ? null : B.Q0 > 0} qs={enDirect ? 0 : qs} bas={B.commande === 'tor' ? B.bas : null} haut={B.commande === 'tor' ? B.haut : null} hMesure={hMes}/>
      <div style={{ fontSize: 13, color: KIT.txt2, textAlign: 'center', margin: '0 6px 4px' }}>{enDirect ? 'La cuve suit la dernière mesure reçue de la carte (le robinet n’est pas mesuré).' : <>La cuve montre <strong style={{ color: COUL.mod }}>le modèle</strong> à l’instant choisi{hMes !== null ? <> ; le point bleu sur la règle est <strong style={{ color: COUL.mes }}>la mesure</strong> au même instant</> : null}.</>}</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '4px' }}>
        {A.joue ? <button onClick={A.pause} style={styleBouton(true, '#475569')}><Pic n="pause"/>Pause</button>
          : <button onClick={A.lancer} style={styleBouton(true, '#0369a1')}>{A.t > 0 && A.t < R.duree ? '▶ Reprendre' : A.t >= R.duree - 1e-6 ? '↻ Rejouer le modèle' : '▶ Jouer le modèle'}</button>}
        <label style={{ flex: '1 1 160px', minWidth: 0 }}><span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Instant : {nb(A.t, 0)}{NB}s après l’origine</span>
          <input type="range" min={0} max={Math.max(1, R.duree)} step={1} value={A.t} onChange={e => A.setT(Number(e.target.value))} aria-label="Instant du modèle" style={{ width: '100%', minHeight: 30 }}/></label>
        <span style={{ display: 'flex', gap: 4 }}>{[[10, '×10'], [30, '×30'], [100, '×100']].map(([x, l]) => <button key={x} onClick={() => A.setVit(x)} aria-pressed={A.vit === x} style={{ ...stylePetitBouton(A.vit === x, '#334155'), minHeight: 40 }}>{l}</button>)}</span>
      </div>
    </div>);
}

// ====================================================
export function SimulationChateauLabo() {
  const [tpUrl] = useState(tpDeLUrl);
  const [mode, setMode] = useState(() => (tpUrl ? 'explore' : modeOuverture('chateau2-guide-p1')));
  useSignalerMode(mode);
  const [suiviD, noterD] = useCompteurDefi();
  const [B, setB] = useEtatPersistant(CLE_B, INIT);
  const [Bx, setBx] = useState(() => ({ ...INIT, source: tpUrl ? 'carte' : 'demo', robinet: true, commande: 'tor', essai: tpUrl ? -1 : 0, duree: 0 }));
  const [fichier, setFichier] = useState(null);
  const [parc, setParc] = useEtatPersistant('chateau2-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant('chateau2-guide-p1', VIDE), [g2, setG2] = useEtatPersistant('chateau2-guide-p2', VIDE);
  const [carnet, setCarnet] = useEtatPersistant('chateau2-carnet', {});
  const [ouv, setOuv] = useState({ hyp: false, essayer: false, retenir: false });
  const [defi, setDefi] = useState(null);
  const live = useMesuresArduino('chateau');
  const ref = useRef(null);
  const etroit = useEtroit(ref, 600);
  const nouveauDefi = () => setDefi({ ...M.tirageDefi(), rep: { qp: '', qs: '' }, verifie: false, banc: { ...INIT, source: 'defi', commande: 'tor', bas: 18, haut: 22, Qp: 60, Q0: 30, duree: 0 } });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(); };
  const enGuide = mode === 'guide', enExplore = mode === 'explore', enDefi = mode === 'defi';
  // l'exploration a son propre banc (Bx) : les réglages du parcours ne sont pas écrasés
  const banc = enExplore ? Bx : B;
  const D = useDonnees(banc, live, fichier);
  const R = useMemo(() => calculer(banc, D.serie), [banc, D.serie]);
  const A = useAnim(R.duree);
  const guide = [g1, g2][parc - 1] || g1, setGuide = [setG1, setG2][parc - 1] || setG1;
  const s = D.serie;
  const prep = patch => () => setB(b => ({ ...b, source: 'demo', ecart: null, outil: 'lire', vue: 'h', origineMise: false, ...patch }));
  const uA = t => (s ? s.u[indiceA(s, t)] : NaN);
  const Sb = M.borne(B.S, M.BORNES.S);
  const ec = B.ecart && B.ecart.A && B.ecart.B ? { dt: B.ecart.B.t - B.ecart.A.t, dh: B.ecart.B.h - B.ecart.A.h, uA: uA(B.ecart.A.t), uB: uA(B.ecart.B.t) } : null;
  const descenteOk = ec && ec.dt >= 5 && ec.dh <= -0.6 && ec.uA === 0 && ec.uB === 0;
  const monteeOk = ec && ec.dt >= 5 && ec.dh >= 0.6 && ec.uA === 1 && ec.uB === 1;
  const qsTrouve = Number.isFinite(carnet.qs) ? carnet.qs : NaN, qpTrouve = Number.isFinite(carnet.qp) ? carnet.qp : NaN;
  const qsCalc = descenteOk ? Sb * -ec.dh / ec.dt : NaN;
  const qpCalc = monteeOk && Number.isFinite(qsTrouve) ? Sb * ec.dh / ec.dt + qsTrouve : NaN;
  // l'origine est-elle placée sur une mise en marche de la pompe (dans les 3 s qui la suivent) ?
  const surMarche = !!s && [0, 0.5, 1, 1.5, 2, 2.5].some(d => uA(R.t0 - d) === 1 && uA(R.t0 - d - 0.5) === 0);
  const sb = s ? s.bas : NaN, sh = s ? s.haut : NaN;
  const seuilsCopies = Number.isFinite(sb) && Number.isFinite(sh) && Math.abs(B.bas - sb) <= 0.25 && Math.abs(B.haut - sh) <= 0.25;
  const proche = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 0.1 * b;
  // en exploration, le modèle reprend tout seul les seuils envoyés par la carte : il applique le même programme qu'elle
  const [seuilsRecus, setSeuilsRecus] = useState('');
  const cleSeuils = enExplore && Number.isFinite(sb) && Number.isFinite(sh) ? `${sb};${sh}` : '';
  if (cleSeuils && cleSeuils !== seuilsRecus) { setSeuilsRecus(cleSeuils); setBx(b => ({ ...b, bas: sb, haut: sh })); }
  const vis = (...k) => new Set(['graphe', ...k]);
  const ec1 = ec ? `Δt = ${nb(ec.dt, 1)} s et Δh = ${nb(ec.dh, 2)} cm` : 'Δt = … et Δh = …';

  // ───────────── Parcours 1 : le modèle de la régulation ─────────────
  const ETAPES1 = [
    { id: 'maquette', titre: 'Le château d’eau du labo', vis: new Set(['scene']),
      texte: <>Une <strong>pompe</strong> remplit une cuve ; l’eau sort par un <strong>robinet</strong> resté ouvert ; un <strong>capteur de pression</strong>, que vous étalonnez en TP, donne la hauteur d’eau h. La carte régule en <strong>tout ou rien</strong> : elle met la pompe en marche sous le seuil bas et l’arrête au-dessus du seuil haut. Le modèle traduit la conservation du volume d’eau : S·frac(dh|dt) = Q_p·u − Q_s (S : section de la cuve en cm² ; Q_p : débit de la pompe et Q_s : débit qui sort par le robinet, en mL/s ; u = 1 pompe en marche, 0 pompe arrêtée).</>,
      tache: { type: 'qcm', q: 'Pompe en marche et robinet ouvert : à quelle vitesse le niveau monte-t-il ?', ordreFixe: true, bonne: 1,
        options: ['frac(Q_p|S) : seul le débit de la pompe compte', 'frac(Q_p − Q_s|S) : il entre Q_p et sort Q_s', 'frac(Q_s|S) : seul le débit du robinet compte', 'frac(Q_p + Q_s|S) : les deux débits s’ajoutent'],
        expl: 'Chaque seconde, la cuve reçoit Q_p et perd Q_s : elle gagne Q_p − Q_s, réparti sur la section S. Pompe arrêtée, elle perd Q_s : le niveau descend à la vitesse frac(Q_s|S).',
        indice: 'Avec u = 1, que vaut S·frac(dh|dt) ?' } },
    { id: 'origine', titre: 'Placer l’origine sur une mise en marche', vis: vis('scene', 'origine', 'source', 'essai', 'duree'),
      texte: <>Les points bleus sont des mesures (ici un poste de démonstration, calé sur un vrai enregistrement du TP ; en TP, les vôtres). Seuils du programme : 19 et 20{NB}cm. La bande orange sous le graphique montre quand la pompe est en marche. Choisissez « Placer l’origine des temps », puis cliquez sur le point où une bande orange commence (après la première montée).</>,
      tache: { type: 'action', ok: surMarche && !!B.origineMise, label: 'Rétablir : essai 1 de démonstration', faire: prep({ essai: 0, t0: 0, duree: 120 }),
        consigne: surMarche && B.origineMise ? '✓ Origine placée sur une mise en marche de la pompe.' : 'Placez l’origine sur le début d’une bande orange (mise en marche de la pompe).' } },
    { id: 'descente', titre: 'Mesurer la pente d’une descente', vis: vis('scene', 'origine', 'ecart', 'duree', 'source', 'essai'),
      texte: <>Pompe arrêtée, seul le robinet vide la cuve. Choisissez « Mesurer un écart » et cliquez sur deux points d’une même <strong>descente</strong> (pas de bande orange), le plus loin possible l’un de l’autre : A au début, B à la fin.</>,
      tache: { type: 'action', ok: !!descenteOk, label: 'Rétablir : essai 1 de démonstration', faire: prep({ essai: 0, t0: 40, duree: 120, outil: 'ecart' }),
        consigne: descenteOk ? `✓ ${ec1}.` : ec ? 'A et B doivent être sur une même descente (pompe arrêtée), au moins 5 s et 0,6 cm l’un de l’autre, B après A.' : 'Placez A puis B sur une descente.' } },
    { id: 'qs', titre: 'Le débit qui sort par le robinet', vis: vis('scene', 'ecart', 'S', 'duree'),
      texte: <>Sur la descente : {ec1}. Section de la cuve : S = {nb(Sb, 0)}{NB}cm² (démonstration ; en TP, mesurez votre cuve et changez S). Pompe arrêtée, le volume perdu S·|Δh| sort par le robinet pendant Δt. Rappel : 1 cm³ = 1 mL.</>,
      tache: { type: 'num', q: 'Que vaut le débit Q_s qui sort par le robinet, en mL/s ?', unite: 'mL/s', vrai: qsCalc, tol: 0.03, affiche: x => nb(x, 1), cs: 2, carnet: 'débit du robinet Q_s',
        bloque: descenteOk ? null : 'Revenez à l’étape précédente : placez A et B sur une descente.',
        surReussite: x => setCarnet(c => ({ ...c, qs: x })),
        calcul: () => ['Q_s = S × frac(|Δh||Δt) (volume perdu par seconde).', `Q_s = ${nb(Sb, 0)} cm² × frac(${nb(-ec.dh, 2)} cm|${nb(ec.dt, 1)} s) = ${nb(qsCalc, 1)} mL/s.`, 'Hypothèses : section constante, débit du robinet constant sur la bande des seuils.'],
        pieges: ec ? [[-ec.dh / ec.dt, 'C’est la vitesse de descente du niveau, en cm/s : multipliez par la section S.'], [Sb * ec.dt / -ec.dh, 'Le rapport est inversé : |Δh| au numérateur, Δt au dénominateur.'], [qsCalc * 60 / 1000, 'C’est en L/min : la question demande des mL/s.']] : [],
        indice: 'Volume perdu : S × |Δh| (en cm³, donc en mL). Divisez par Δt.' } },
    { id: 'montee', titre: 'Mesurer la pente d’une montée', vis: vis('scene', 'origine', 'ecart', 'duree', 'source', 'essai'),
      texte: <>Même méthode sur une <strong>montée</strong> (bande orange) : A au début, B à la fin.</>,
      tache: { type: 'action', ok: !!monteeOk, label: 'Rétablir : essai 1 de démonstration', faire: prep({ essai: 0, t0: 40, duree: 120, outil: 'ecart' }),
        consigne: monteeOk ? `✓ ${ec1}.` : ec ? 'A et B doivent être sur une même montée (pompe en marche), au moins 5 s et 0,6 cm l’un de l’autre, B après A.' : 'Placez A puis B sur une montée.' } },
    { id: 'qp', titre: 'Le débit de la pompe', vis: vis('scene', 'ecart', 'S', 'duree'),
      texte: <>Sur la montée : {ec1}. Pendant la montée, la cuve gagne Q_p − Q_s, car le robinet reste ouvert ; vous avez trouvé Q_s = {Number.isFinite(qsTrouve) ? nb(qsTrouve, 1) : '…'}{NB}mL/s.</>,
      tache: { type: 'num', q: 'Que vaut le débit Q_p de la pompe, en mL/s ?', unite: 'mL/s', vrai: qpCalc, tol: 0.03, affiche: x => nb(x, 1), cs: 2, carnet: 'débit de la pompe Q_p',
        bloque: !Number.isFinite(qsTrouve) ? 'Trouvez d’abord Q_s (étape « Le débit qui sort par le robinet »).' : monteeOk ? null : 'Revenez à l’étape précédente : placez A et B sur une montée.',
        surReussite: x => setCarnet(c => ({ ...c, qp: x })),
        calcul: () => ['Montée : S × frac(Δh|Δt) = Q_p − Q_s, donc Q_p = S × frac(Δh|Δt) + Q_s.', `Q_p = ${nb(Sb, 0)} × frac(${nb(ec.dh, 2)}|${nb(ec.dt, 1)}) + ${nb(qsTrouve, 1)} = ${nb(qpCalc, 1)} mL/s.`, 'Hypothèse : débits constants pendant la montée.'],
        pieges: ec && Number.isFinite(qsTrouve) ? [[Sb * ec.dh / ec.dt, 'C’est Q_p − Q_s : le robinet ouvert vide la cuve pendant que la pompe la remplit. Ajoutez Q_s.'], [Sb * ec.dh / ec.dt - qsTrouve, 'Il faut ajouter Q_s, pas le retrancher.'], [ec.dh / ec.dt, 'C’est une vitesse en cm/s : multipliez par S, puis ajoutez Q_s.']] : [],
        indice: 'S × frac(Δh|Δt) donne Q_p − Q_s. Ajoutez Q_s.' } },
    { id: 'regler', titre: 'Régler le modèle de la régulation', vis: vis('scene', 'commande', 'seuils', 'Qp', 'Q0', 'duree', 'origine', 'source', 'essai'),
      retenirTitre: 'Pentes et débits',
      retenir: <><SvgPentes/><Formule><msub><mi>Q</mi><mi>s</mi></msub><mo>=</mo><mi>S</mi><mo>·</mo><msub><mi>v</mi><mi>d</mi></msub></Formule><Formule><msub><mi>Q</mi><mi>p</mi></msub><mo>=</mo><mi>S</mi><mo>·</mo><msub><mi>v</mi><mi>m</mi></msub><mo>+</mo><msub><mi>Q</mi><mi>s</mi></msub></Formule><ul style={ULS}>
        <li>v_d : vitesse de descente (pompe arrêtée) ; v_m : vitesse de montée (pompe en marche).</li>
        <li>S en cm², v en cm/s : les débits sortent en cm³/s, soit en mL/s.</li></ul></>,
      texte: <>Vous avez trouvé Q_p = {Number.isFinite(qpTrouve) ? nb(qpTrouve, 1) : '…'}{NB}mL/s et Q_s = {Number.isFinite(qsTrouve) ? nb(qsTrouve, 1) : '…'}{NB}mL/s. Donnez au modèle la commande « tout ou rien », les seuils du programme{Number.isFinite(sb) ? ` (${nb(sb, 1)} et ${nb(sh, 1)} cm)` : ''} et vos deux débits. La courbe orange régule alors comme la carte, à partir de l’origine.</>,
      tache: { type: 'action', label: 'Rétablir : commande tout ou rien, seuils du programme', faire: prep({ essai: 0, t0: 41, duree: 120, commande: 'tor', bas: 19, haut: 20 }),
        ok: B.commande === 'tor' && seuilsCopies && proche(B.Qp, qpTrouve) && proche(B.Q0, qsTrouve),
        consigne: B.commande !== 'tor' ? 'Pompe du modèle : « tout ou rien ».' : !seuilsCopies ? 'Mettez au modèle les seuils du programme.' : !(proche(B.Qp, qpTrouve) && proche(B.Q0, qsTrouve)) ? 'Réglez Q_p et Q_s du modèle sur vos valeurs (à 10 % près).' : '✓ Le modèle régule comme la carte.' } },
    { id: 'periode', titre: 'Comparer les cycles', vis: vis('scene', 'commande', 'seuils', 'Qp', 'Q0', 'duree', 'origine', 'ecart', 'source', 'essai', 'ecartMoyen'),
      texte: <>Comparez les cycles du modèle (orange) et ceux de la mesure (bleu) sur 2 minutes : leur durée, et les hauteurs où le niveau fait demi-tour. Vous pouvez mesurer une période avec « Mesurer un écart » (de A sur une mise en marche à B sur la suivante).</>,
      tache: { type: 'qcm', q: 'Les cycles mesurés sont un peu plus longs que ceux du modèle. Pourquoi ?', ordreFixe: true, bonne: 2,
        options: ['Le modèle est faux : il faut changer de modèle', 'La pompe réelle est plus puissante que celle du modèle', 'Le vrai niveau dépasse les seuils avant de faire demi-tour', 'La carte se trompe de seuil une fois sur deux'],
        expl: 'Le modèle fait demi-tour exactement aux seuils. Le vrai niveau les dépasse d’environ 0,15 cm : la carte ne lit h que toutes les 0,5 s, la pompe met un instant à démarrer ou à s’arrêter, et la surface fait des vagues. Le niveau parcourt donc plus de 1 cm à chaque cycle, et le cycle dure plus longtemps. Un écart entre modèle et mesure n’oblige pas à jeter le modèle : il signale une hypothèse à discuter (ici, une réaction instantanée).',
        indice: 'Regardez les points bleus les plus hauts et les plus bas : sont-ils exactement aux seuils ?' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1', vis: vis('scene', 'commande', 'seuils', 'Qp', 'Q0', 'duree', 'origine', 'ecart', 'source', 'essai'),
      retenirTitre: 'Comparer un modèle à la mesure',
      retenir: <><SvgComparer/><ul style={ULS}>
        <li>On règle le modèle avec des grandeurs mesurées (débits lus sur les pentes), puis on le compare à la mesure.</li>
        <li>Un écart qui reste révèle une <strong>hypothèse</strong> à revoir, comme la réaction instantanée de la pompe.</li></ul></>,
      texte: <>Vous savez lire sur une régulation tout ou rien la vitesse de montée et celle de descente, en déduire le débit du robinet et celui de la pompe, régler un modèle avec ces valeurs et expliquer pourquoi le vrai niveau dépasse les seuils. Parcours suivant : « 2. Les seuils ».</>,
      tache: null },
  ];
  // ───────────── Parcours 2 : les seuils ─────────────
  const ETAPES2 = [
    { id: 'ecart', titre: 'Écarter les seuils', vis: vis('scene', 'commande', 'seuils', 'Qp', 'Q0', 'duree', 'origine', 'source', 'essai'),
      texte: <>Essai 2 de démonstration : seuils écartés, 15 et 25{NB}cm. Donnez les mêmes seuils au modèle (tout ou rien, avec vos débits du parcours 1) et comparez avec l’essai 1 (19 et 20{NB}cm).</>,
      tache: { type: 'qcm', q: 'Avec des seuils écartés, que deviennent les cycles ?', ordreFixe: true, bonne: 0,
        options: ['Plus longs, et moins de mises en marche par heure', 'Plus courts, car la pompe tourne plus souvent', 'Identiques : la période ne dépend que des débits', 'Plus longs, mais avec autant de mises en marche'],
        expl: 'Le niveau doit parcourir 10 cm au lieu de 1 cm : chaque montée et chaque descente dure environ 10 fois plus longtemps. La pompe démarre beaucoup moins souvent (moins d’usure du relais), mais le niveau varie beaucoup plus.',
        indice: 'Durée d’une montée = écart entre les seuils divisé par la vitesse de montée.' },
      bouton: { label: 'Rétablir : essai 2, seuils 15 et 25 cm', faire: prep({ essai: 1, t0: 0, duree: 0, commande: 'tor', bas: 15, haut: 25 }) } },
    { id: 'robinet', titre: 'Ouvrir davantage le robinet', vis: vis('scene', 'commande', 'seuils', 'Qp', 'Q0', 'duree', 'origine', 'source', 'essai'),
      texte: <>Gardez la régulation du modèle et augmentez Q_s, comme si on ouvrait davantage le robinet, sans changer la pompe. Regardez la durée des montées et celle des descentes.</>,
      tache: { type: 'qcm', q: 'Robinet plus ouvert (Q_s plus grand) : que deviennent les durées ?', ordreFixe: true, bonne: 3,
        options: ['Les deux durées augmentent', 'Les deux durées diminuent', 'Elles ne changent pas : les seuils sont les mêmes', 'Montée plus longue, descente plus courte'],
        expl: 'Montée : la cuve gagne Q_p − Q_s, qui diminue, donc la montée ralentit. Descente : elle perd Q_s, qui augmente, donc la descente accélère. Si Q_s atteint Q_p, le niveau ne monte plus du tout : la pompe ne s’arrête jamais.',
        indice: 'Montée à la vitesse frac(Q_p − Q_s|S), descente à la vitesse frac(Q_s|S).' } },
    { id: 'unSeuil', titre: 'Un seul seuil', vis: vis('scene', 'commande', 'seuils', 'Qp', 'Q0', 'duree', 'origine', 'source', 'essai'),
      texte: <>Essai 3 de démonstration : le programme n’a qu’un <strong>seul seuil</strong> (seuil bas = seuil haut = 20{NB}cm). Regardez la bande « pompe » sous le graphique une fois le seuil atteint.</>,
      tache: { type: 'qcm', q: 'Que fait la pompe une fois le seuil atteint ?', ordreFixe: true, bonne: 0,
        options: ['Elle s’arrête et repart sans cesse', 'Elle s’arrête pour de bon : le niveau est atteint', 'Elle tourne sans arrêt, car le robinet est ouvert', 'Elle ralentit pour garder exactement le niveau voulu'],
        expl: 'Au-dessus du seuil on coupe, en dessous on remet en marche : la moindre vague fait basculer le relais toutes les quelques secondes. Le relais et la pompe s’usent très vite. Deux seuils écartés évitent cela.',
        indice: 'Comptez les changements de la bande orange en une minute.' },
      bouton: { label: 'Rétablir : essai 3, un seuil à 20 cm', faire: prep({ essai: 2, t0: 0, duree: 120, commande: 'tor', bas: 20, haut: 20 }) } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2', vis: TOUT,
      retenirTitre: 'Tout ou rien sur un château d’eau',
      retenir: <><SvgTorCuve/><ul style={ULS}>
        <li>Montée à frac(Q_p − Q_s|S), descente à frac(Q_s|S) ; seuils écartés : cycles plus longs, niveau plus variable.</li>
        <li>Un seul seuil fait claquer le relais ; il faut Q_p &gt; Q_s pour que le niveau remonte.</li></ul></>,
      texte: <>Vous savez prévoir l’effet de l’écart des seuils et de l’ouverture du robinet sur les cycles, et pourquoi un seul seuil fait claquer le relais. En TP, faites la même chose avec vos propres mesures : bouton « Comparer à un modèle » de la page Arduino.</>,
      tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2][parc - 1] || ETAPES1;
  const idx = Math.min(guide.etape, ETAPES.length - 1), et = ETAPES[idx];
  const fin = parc < 2
    ? <button onClick={() => setParc(parc + 1)} style={styleBouton(true, ORANGE_GUIDE)}>Parcours suivant ▶</button>
    : <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      <button onClick={() => setMode('explore')} style={styleBouton(true, '#334155')}><Pic n="search"/>Explorer</button>
      <button onClick={() => changerMode('defi')} style={styleBouton(true, '#0ea5e9')}><Pic n="target"/>Défi</button></span>;

  // ───────────── Défi ─────────────
  const Ddefi = useMemo(() => (defi ? { src: { titres: M.TITRES_DEMO, essais: [{ lignes: defi.lignes }] }, serie: M.serieDepuis({ lignes: defi.lignes }, M.colonnes(M.TITRES_DEMO)), i: 0, manque: null } : null), [defi]);
  const bancD = useMemo(() => (defi ? { ...defi.banc, S: defi.S } : INIT), [defi]);
  const Rdefi = useMemo(() => (Ddefi ? calculer(bancD, Ddefi.serie) : null), [Ddefi, bancD]);
  const setBancD = f => setDefi(d => ({ ...d, banc: typeof f === 'function' ? f(d.banc) : f }));
  const verifierDefi = () => {
    const q = M.lireNb(defi.rep.qp), k = M.lireNb(defi.rep.qs);
    const okQ = Number.isFinite(q) && Math.abs(q - defi.Qp) <= M.TOL_DEFI * defi.Qp, okS = Number.isFinite(k) && Math.abs(k - defi.Qs) <= M.TOL_DEFI * defi.Qs;
    const msg = [];
    if (!Number.isFinite(q) || !Number.isFinite(k)) msg.push('Écrivez deux nombres (virgule ou point).');
    else {
      if (!okS) msg.push(Math.abs(k * 60 / 1000 - defi.Qs) < M.TOL_DEFI * defi.Qs ? 'Q_s : votre valeur semble en L/min ; la réponse est demandée en mL/s.' : `Q_s trop ${k > defi.Qs ? 'grand' : 'petit'} : mesurez la pente d’une descente (pompe arrêtée) et multipliez par S.`);
      if (!okQ) msg.push(Math.abs(q - (defi.Qp - defi.Qs)) < M.TOL_DEFI * defi.Qp ? 'Q_p : vous avez trouvé Q_p − Q_s ; ajoutez Q_s.' : `Q_p trop ${q > defi.Qp ? 'grand' : 'petit'} : mesurez la pente d’une montée, multipliez par S, puis ajoutez Q_s.`);
    }
    const ok = okQ && okS;
    setDefi(d => ({ ...d, verifie: true, ok, msg: ok ? `✓ Bravo : Q_p = ${nb(defi.Qp, 0)} mL/s et Q_s = ${nb(defi.Qs, 0)} mL/s (tolérance 10 %).` : msg.join(' ') }));
    noterD(ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : retrouver les débits d’un poste</div>
    <div style={{ fontSize: 14.5, lineHeight: 1.55, color: KIT.txt, marginBottom: 8 }}>Ce poste, de section S = <strong>{defi.S}{NB}cm²</strong>, régule en tout ou rien entre {defi.bas} et {defi.haut}{NB}cm, robinet ouvert. À partir des mesures, donnez le débit de la pompe <strong>Q_p</strong> et le débit du robinet <strong>Q_s</strong>, en mL/s, à 10 % près. Vous pouvez vérifier avec le modèle.</div>
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
      {[['qp', 'Q_p =', 'Débit de la pompe'], ['qs', 'Q_s =', 'Débit du robinet']].map(([c, l, a]) => <label key={c} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 15 }}><span>{avecIndices(l)}</span>
        <input value={defi.rep[c]} onChange={e => setDefi(d => ({ ...d, rep: { ...d.rep, [c]: e.target.value }, verifie: false }))} aria-label={a} inputMode="decimal"
          style={{ width: 100, fontSize: 15, padding: '6px 8px', border: `1.5px solid ${KIT.bord}`, borderRadius: 8 }}/>mL/s</label>)}
    </div>
    <IndiceDefi>Descente (pompe arrêtée) : Q_s = S·v_d. Montée (pompe en marche) : Q_p = S·v_m + Q_s. Mesurez les pentes avec « Mesurer un écart », sur des points éloignés.</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifierDefi} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={nouveauDefi} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok}>
      <div style={{ fontSize: 14, lineHeight: 1.6 }}>{indicesProfond(<>Descente : v_d = frac(Q_s|S) ≈ {nb(defi.Qs / defi.S, 3)}{NB}cm/s, donc Q_s = {defi.S} × {nb(defi.Qs / defi.S, 3)} ≈ <strong>{nb(defi.Qs, 0)}{NB}mL/s</strong>. Montée : v_m = frac(Q_p − Q_s|S) ≈ {nb((defi.Qp - defi.Qs) / defi.S, 3)}{NB}cm/s, donc Q_p = S·v_m + Q_s ≈ <strong>{nb(defi.Qp, 0)}{NB}mL/s</strong>. Hypothèses : section constante, débits constants entre les seuils.</>)}</div>
    </VoirCorrection>
  </div>);

  // ───────────── panneaux ─────────────
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Section constante</strong> : la cuve est un pavé droit (un vrai jerrican a des bords arrondis : sa section varie un peu avec la hauteur, ce qui compte peu entre deux seuils proches).</li>
      <li><strong>Débits constants</strong> : le débit de la pompe ne dépend pas du niveau (tuyau qui débouche au-dessus de l’eau) ; le débit du robinet augmente un peu avec la hauteur d’eau, mais il varie à peine sur une bande de 1 à 2 cm : on le prend constant. Sur des seuils très écartés, cette hypothèse est moins bonne : à discuter avec vos mesures.</li>
      <li><strong>Fluide incompressible</strong> : 1 mL d’eau qui entre fait monter le niveau de frac(1|S) cm, quelle que soit la hauteur.</li>
      <li><strong>Capteur linéaire</strong> : la carte calcule h avec la droite d’étalonnage que vous avez tracée vous-mêmes ; la mesure est arrondie à un pas d’environ 0,1 cm (conversion de la carte). La simulation n’étalonne rien à votre place.</li>
      <li><strong>Commande</strong> : le modèle réagit dès que le niveau franchit un seuil. La vraie carte ne lit h que toutes les 0,5 s, la pompe met un instant à démarrer et à s’arrêter, la surface fait des vagues : le vrai niveau dépasse un peu les seuils.</li>
      <li><strong>Démonstration</strong> : un poste simulé, calé sur un enregistrement réel du TP (seuils 19 et 20 cm, période d’environ 23 s) ; sa section de 400 cm² est supposée. Un vrai poste donnera d’autres valeurs.</li>
    </ul>);
  const panneauHypo = <div style={{ ...styleBoite, marginTop: 10 }}><Section titre="Hypothèses du modèle" ouvert={ouv.hyp} onBascule={() => setOuv(o => ({ ...o, hyp: !o.hyp }))}>{hypotheses}</Section></div>;
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Le modèle applique le même programme que la carte : ses montées et ses descentes ont-elles les mêmes pentes que la mesure ? Sinon, quel débit faut-il retoucher ?</li>
        <li>Rapprochez les deux seuils jusqu’à n’en faire qu’un : que devient la bande « pompe » ?</li>
        <li>Augmentez Q_s jusqu’à Q_p : que fait la régulation ?</li>
        <li>Changez la section S de 10 % : qu’est-ce qui change sur le modèle, et qu’est-ce qui ne change pas ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Bilan de volume : S·frac(dh|dt) = Q_p·u − Q_s.</li>
        <li>Montée à frac(Q_p − Q_s|S), descente à frac(Q_s|S) : on en tire Q_s = S·v_d et Q_p = S·v_m + Q_s.</li>
        <li>Seuils écartés : cycles plus longs, moins de mises en marche ; un seul seuil fait claquer le relais.</li>
        <li>Le vrai niveau dépasse les seuils (lecture toutes les 0,5 s, pompe qui réagit avec retard, vagues).</li>
      </ul>)}
    </Section>);
  const lienArduino = <div style={{ fontSize: 14, color: KIT.txt2, lineHeight: 1.5, marginTop: 10, padding: '8px 12px', borderRadius: 12, background: '#f0f9ff', border: '1px solid #bae6fd' }}>
    En TP : ouvrez la page <a href={`${import.meta.env.BASE_URL || '/'}arduino-direct.html?tp=chateau`} target="paillasse-arduino">Arduino en direct · château d’eau</a>, branchez la carte, puis cliquez sur « Comparer à un modèle » : vos mesures arrivent ici en direct.</div>;

  // banc du parcours : éléments visibles de l'étape (graphique et panneaux dans deux branches séparées)
  const propsBanc = { B, setB, D, R, live, vis: et.vis, setFichier, etroit, masquerMesures: !!et.masquer, extra: et.extra || null };
  return (
    <div ref={ref} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleChateau/>
      <style>{`
        .chl-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 1000px) { .chl-l1 { grid-template-columns: minmax(300px, 0.8fr) minmax(0, 1.5fr); }
          .chl-guide > .chl-carte { grid-column: 1; grid-row: 1 / span 2; } .chl-guide > .chl-gr { grid-column: 2; grid-row: 1; } .chl-guide > .chl-pa { grid-column: 2; grid-row: 2; } }
        .chl-banc { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); }
        .chl-g { display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); min-width: 0; }
        @media (min-width: 1180px) { .chl-ex .chl-banc { grid-template-columns: minmax(0, 1fr) 330px; align-items: start; } }
      `}</style>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
        <h2 style={{ margin: 0, fontSize: 18, color: KIT.txt, fontWeight: 700 }}>Le château d’eau du labo : modèle et mesure</h2>
        <BoutonsModes mode={mode} setMode={changerMode}/>
      </div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Une cuve remplie par une pompe et vidée par un robinet, régulée en tout ou rien : la courbe <strong style={{ color: COUL.mes }}>mesurée</strong> et celle du <strong style={{ color: COUL.mod }}>modèle</strong> sur le même graphique. Vous choisissez le modèle et vous le réglez à la main.</div>
      <EtatCarte live={live}/>
      {enGuide && <>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
          <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Parcours :</span>
          {[[1, '1. Le modèle de la régulation'], [2, '2. Les seuils']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{[g1, g2][k - 1].etape > 0 ? ` (étape ${[g1, g2][k - 1].etape + 1})` : ''}</button>)}
        </div>
        <div className="chl-l1 chl-guide">
          <div className="chl-carte">
            <CarteParcours rang={parc} total={2} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/>
            {et.vis.has('scene') && et.vis.has('graphe') && !etroit && <div style={{ marginTop: 10 }}><SceneAnimee B={B} R={R} A={A} live={live} D={D}/></div>}
          </div>
          <div className="chl-gr">{et.vis.has('graphe') ? <Banc {...propsBanc} rendu="graphe"/> : <SceneAnimee B={B} R={R} A={A} live={live} D={D}/>}</div>
          <div className="chl-pa">
            <Banc {...propsBanc} rendu="panneaux"/>
            {et.bouton && <div style={{ marginTop: 8 }}><button onClick={et.bouton.faire} style={styleBouton(false, '#0f766e')}>{et.bouton.label}</button></div>}
          </div>
        </div>
        {idx >= ETAPES.length - 1 && <>{lienArduino}{panneauHypo}</>}
      </>}
      {enExplore && <div className="chl-ex">
        <Banc B={Bx} setB={setBx} D={D} R={R} live={live} vis={TOUT} setFichier={setFichier} tCur={A.t} etroit={etroit}/>
        <div className="chl-l1" style={{ marginTop: 10, marginBottom: 0 }}>
          <SceneAnimee B={Bx} R={R} A={A} live={live} D={D}/>
          <div style={{ ...styleBoite, padding: 10, fontSize: 14, color: KIT.txt, lineHeight: 1.55 }}>
            <strong>Comment s’en servir</strong>
            {indicesProfond(<ol style={{ margin: '6px 0 0', paddingLeft: 20 }}>
              <li>Choisissez l’essai, puis « Placer l’origine des temps » au début de la phase à étudier : le modèle part de la hauteur mesurée à cet instant.</li>
              <li>Gardez la pompe du modèle en « tout ou rien », puis réglez Q_p et Q_s à la main jusqu’à ce que la courbe orange recouvre les points bleus.</li>
              <li>Jouez le modèle : la cuve se remplit et se vide comme lui.</li>
            </ol>)}
            {!live.essais.length && lienArduino}
          </div>
        </div>
        <div style={{ maxWidth: 980, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enDefi && defi && <div>
        <div style={{ ...styleBoite, marginBottom: 10 }}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.poste`} etat={suiviD}/></div>
        <Banc B={bancD} setB={setBancD} D={Ddefi} R={Rdefi} live={live} vis={new Set(['graphe', 'origine', 'ecart', 'duree', 'commande', 'seuils', 'Qp', 'Q0'])} setFichier={() => {}} etroit={etroit}/>
        {panneauHypo}
      </div>}
    </div>
  );
}
