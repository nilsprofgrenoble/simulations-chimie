import { useSignalerMode, declarerDefis, useCompteurDefi, SuiviDefi, modeOuverture } from "../suivi";
import { useState, useMemo, useRef, useEffect } from "react";
import { cardStyle, CarteParcours, useEtatPersistant, KIT, styleBouton, stylePetitBouton, styleBoite, Section, BoutonsModes, IndiceDefi, indicesProfond, ORANGE_GUIDE, Formule, VoirCorrection, avecIndices } from "../commun";
import { Pic } from "../Pictos";
import * as M from "./chateauLaboModele";
import { useMesuresArduino } from "./chateauLaboMesures";
import { SceneCuve, GrapheBanc, StyleChateau, SvgDebitPente, SvgVidange, SvgEquilibre, SvgTorCuve } from "./ChateauLaboScene";
import { useEtroit } from "./exploAnim";
import { reduitMouvement } from "./hookHorloge";

// ====================================================
// SIM 435 — « Le château d'eau du labo : modèle et mesure » (terminale STL, SPCL, Systèmes et procédés, chapitre Régulation).
//  « La paillasse jumelle » : la courbe h(t) MESURÉE sur le vrai château d'eau du TP (page « Arduino en direct », bouton « Comparer à un modèle »)
//  s'affiche en direct par-dessus la courbe du MODÈLE ; l'élève choisit le modèle de sortie et règle les paramètres à la main (aucun ajustement
//  automatique). Sans carte : mesures de démonstration (un poste simulé) ou fichier CSV de la page.
//  Parcours 1 « Le débit de la pompe » : remplissage robinet fermé (Qp = S × pente), puis vidange : droite ou Torricelli (√h linéaire).
//  Parcours 2 « L'équilibre naturel » : pompe et robinet ouverts, h_éq = (Qp / k)².
//  Parcours 3 « Tout ou rien » : deux seuils sur le modèle réglé, durées de montée et de descente, un seul seuil.
//  Capacités visées (jamais affichées) : tracer et exploiter l'évolution temporelle des grandeurs utiles pour des régulations TOR à un et deux seuils ;
//  relation entre débit volumique et vitesse d'écoulement, conservation du débit (transport des fluides) ; estimer la hauteur de liquide dans un
//  réservoir (mesure de pression) ; exploiter le théorème de Bernoulli (la vidange de Torricelli en est une conséquence, donnée comme modèle).
//  Le modèle (chateauLaboModele.js) n'est jamais la source des exercices (leçon de SAPP919).
// ====================================================
const NB = M.NB, nb = M.nbf, COUL = M.COUL;
const SIM_ID = 435, CLE_B = 'chateau-banc-v1';
declarerDefis(SIM_ID, [['poste', 'Retrouver les réglages d’un poste']]);
const VIDE = { etape: 0, reps: {}, verifs: {}, reussies: {} };
const ULS = { margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.6 };
const DEMO = M.essaisDemo();
const INIT = { source: 'demo', essai: 0, t0: 0, duree: 0, vue: 'h', outil: 'lire', ecart: null, recouvre: false, voirEcart: false,
  S: M.DEFAUT.S, Qp: M.DEFAUT.Qp, sortie: 'torricelli', k: M.DEFAUT.k, Q0: M.DEFAUT.Q0, hR: 0, robinet: false, commande: 'marche', bas: 5, haut: 24, h0: 4 };
const TOUT = new Set(['scene', 'graphe', 'source', 'essai', 'origine', 'ecart', 'vue', 'duree', 'commande', 'robinet', 'sortie', 'Qp', 'k', 'Q0', 'seuils', 'S', 'ecartMoyen', 'lecture']);
const DUREES = [[0, 'jusqu’à la fin'], [120, '2 min'], [300, '5 min'], [600, '10 min'], [1200, '20 min'], [1800, '30 min']];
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
const paramsDe = B => ({ S: M.borne(B.S, M.BORNES.S), Qp: B.Qp, sortie: B.sortie, k: B.k, Q0: B.Q0, hR: B.hR, robinet: B.robinet });
function calculer(B, serie) {
  const p = paramsDe(B);
  const tFin = serie ? serie.t[serie.t.length - 1] : 0;
  const t0 = serie ? Math.max(serie.t[0], Math.min(tFin, B.t0)) : 0;
  const duree = B.duree || (serie ? Math.max(60, tFin - t0) : 900);
  const h0 = serie ? serie.h[indiceA(serie, t0)] : B.h0;
  const uDe = serie ? t => serie.u[indiceA(serie, t0 + t)] : null;
  const commande = B.commande === 'mesure' && !(serie && serie.u.some(x => x === 1 || x === 0)) ? 'marche' : B.commande;
  const modele = M.simuler(p, { h0, duree: Math.min(duree, 4000), commande, bas: B.bas, haut: B.haut, uDe });
  let em = NaN;
  if (serie) { const tm = [], hm = []; serie.t.forEach((t, i) => { const r = t - t0; if (r >= 0 && r <= duree) { tm.push(r); hm.push(serie.h[i]); } }); em = M.ecartMoyen(modele, tm, hm); }
  return { p, t0, duree, h0, modele, em, heq: M.hEquilibre(p) };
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
        : <>Mesures arrêtées. <a href="arduino-direct.html?tp=chateau" target="paillasse-arduino" style={{ color: '#9a3412' }}>Rouvrez la page Arduino</a></>}
      <span style={{ fontWeight: 400, fontSize: 13.5, color: KIT.txt2 }}>{live.essais.reduce((s, e) => s + e.lignes.length, 0)} mesures reçues{live.essais.length > 1 ? ` en ${live.essais.length} essais` : ''}</span>
    </div>);
}

// ---------- le banc de comparaison : graphique + panneaux (vis : éléments visibles) ----------
function Banc({ B, setB, D, R, live, vis = TOUT, setFichier, tCur = null, etroit, masquerMesures = false, extra = null, pulse = false }) {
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
      {v('vue') && <Segment titre="Grandeur tracée" valeur={B.vue} onChange={x => maj({ vue: x })} options={[['h', 'h (cm)'], ['racine', '√h']]}/>}
    </div>));
  const torOk = B.bas <= B.haut;
  const panneauModele = indicesProfond(
    <div style={{ ...styleBoite, padding: 10 }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: COUL.mod, marginBottom: 6 }}>Le modèle : S·frac(dh|dt) = Q_p·u − Q_s</div>
      {v('commande') && <label style={{ display: 'block', marginBottom: 8 }}><span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Pompe du modèle (u = 1 en marche, 0 arrêtée)</span>
        <select value={B.commande} onChange={e => maj({ commande: e.target.value })} style={{ width: '100%', minHeight: 42, fontSize: 14.5, borderRadius: 8, border: `1px solid ${KIT.bord}`, padding: '4px 8px' }}>
          <option value="arret">arrêtée</option><option value="marche">en marche</option>
          <option value="mesure" disabled={!(serie && serie.u.some(x => x === 1 || x === 0))}>comme la vraie pompe (état mesuré)</option>
          <option value="tor">tout ou rien, avec les seuils du modèle</option></select></label>}
      {v('seuils') && B.commande === 'tor' && <>
        <Reglage nom="Seuil bas" valeur={B.bas} onChange={x => maj({ bas: Math.min(x, B.haut) })} min={1} max={34} pas={0.5} unite="cm" couleur={COUL.bas}/>
        <Reglage nom="Seuil haut" valeur={B.haut} onChange={x => maj({ haut: Math.max(x, B.bas) })} min={1} max={34} pas={0.5} unite="cm" couleur={COUL.haut}
          aide={torOk && B.bas === B.haut ? 'Un seul seuil : seuil bas = seuil haut.' : null}/>
      </>}
      {v('Qp') && <Reglage nom="Q_p : débit de la pompe" valeur={B.Qp} onChange={x => maj({ Qp: x })} min={1} max={80} pas={0.5} unite="mL/s"/>}
      {v('robinet') && <Segment titre="Robinet du modèle" valeur={B.robinet} onChange={x => maj({ robinet: x })} options={[[false, 'fermé'], [true, 'ouvert']]}/>}
      {v('sortie') && B.robinet && <Segment titre="Débit de sortie Q_s" valeur={B.sortie} onChange={x => maj({ sortie: x })} options={[['constant', 'constant : Q_s = Q_0'], ['torricelli', 'vidange par le robinet : Q_s = k·√h']]}/>}
      {v('Q0') && B.robinet && B.sortie === 'constant' && <Reglage nom="Q_0 : débit de sortie" valeur={B.Q0} onChange={x => maj({ Q0: x })} min={1} max={60} pas={0.5} unite="mL/s"/>}
      {v('k') && B.robinet && B.sortie === 'torricelli' && <Reglage nom="k : réglage du robinet" valeur={B.k} onChange={x => maj({ k: x })} min={0.5} max={20} pas={0.05} unite="mL·s⁻¹·cm⁻¹ᐟ²" dec={2}
        aide="k est le débit de sortie, en mL/s, quand l’eau est 1 cm au-dessus du robinet. Plus le robinet est ouvert, plus k est grand."/>}
      {v('S') && <Reglage nom="S : section de la cuve" valeur={B.S} onChange={x => maj({ S: x })} min={100} max={1500} pas={5} unite="cm²" dec={0} couleur="#0f766e"
        aide="Mesurez la cuve à la règle : longueur × largeur intérieures (démonstration : 20 cm × 20 cm)."/>}
      {v('S') && v('hR') && <Reglage nom="Hauteur du robinet au-dessus du zéro du capteur" valeur={B.hR} onChange={x => maj({ hR: x })} min={0} max={10} pas={0.5} unite="cm" couleur="#0f766e"/>}
      {!serie && v('graphe') && <Reglage nom="h au départ" valeur={B.h0} onChange={x => maj({ h0: x })} min={0} max={34} pas={0.5} unite="cm" couleur="#0f766e"/>}
      {extra}
    </div>);
  const lignesInfo = [];
  if (serie && Number.isFinite(R.h0)) lignesInfo.push(`Le modèle part de h = ${nb(R.h0, 2)} cm, la hauteur mesurée à l’origine.`);
  return (
    <div className="chl-banc">
      <div className="chl-g">
        {v('graphe') && <div style={{ ...styleBoite, padding: 6 }}>
          {message && <div style={{ fontSize: 14.5, color: '#9a3412', fontWeight: 700, margin: '4px 8px 6px' }}>{message}</div>}
          <GrapheBanc serie={serie} t0={R.t0} modele={R.modele} duree={R.duree} vue={B.vue} outil={B.outil}
            onOrigine={t => maj({ t0: t, outil: 'lire', ecart: null, origineMise: true })} ecart={B.ecart} onEcart={e => maj({ ecart: e })}
            tCur={tCur} seuilsModele={B.commande === 'tor' ? [B.bas, B.haut] : null} heq={v('heq') && B.robinet && B.sortie === 'torricelli' ? R.heq : null}
            masquerMesures={masquerMesures} etroit={etroit} pulse={pulse}/>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', margin: '4px 8px', fontSize: 13.5, color: KIT.txt2 }}>
            {lignesInfo.map((l, i) => <span key={i}>{l}</span>)}
            {v('ecartMoyen') && serie && <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={B.voirEcart} onChange={e => maj({ voirEcart: e.target.checked })} style={{ width: 18, height: 18 }}/>Afficher l’écart moyen modèle–mesure</label>}
            {v('ecartMoyen') && B.voirEcart && Number.isFinite(R.em) && <strong style={{ color: KIT.txt }}>écart moyen : {nb(R.em, 2)}{NB}cm</strong>}
          </div>
        </div>}
        {panneauMesures}
      </div>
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
      <SceneCuve h={h} u={u ? 1 : 0} robinet={enDirect ? null : B.robinet} qs={enDirect ? 0 : qs} bas={B.commande === 'tor' ? B.bas : null} haut={B.commande === 'tor' ? B.haut : null} heq={!enDirect && B.robinet && B.sortie === 'torricelli' ? R.heq : null} hMesure={hMes}/>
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
  const [mode, setMode] = useState(() => (tpUrl ? 'explore' : modeOuverture('chateau-guide-p1')));
  useSignalerMode(mode);
  const [suiviD, noterD] = useCompteurDefi();
  const [B, setB] = useEtatPersistant(CLE_B, INIT);
  const [Bx, setBx] = useState(() => ({ ...INIT, source: tpUrl ? 'carte' : 'demo', robinet: true, commande: tpUrl ? 'mesure' : 'tor', essai: tpUrl ? -1 : 0, duree: 0, Qp: 20, k: 5 }));
  const [fichier, setFichier] = useState(null);
  const [parc, setParc] = useEtatPersistant('chateau-parcours-choix', 1);
  const [g1, setG1] = useEtatPersistant('chateau-guide-p1', VIDE), [g2, setG2] = useEtatPersistant('chateau-guide-p2', VIDE), [g3, setG3] = useEtatPersistant('chateau-guide-p3', VIDE);
  const [carnet, setCarnet] = useEtatPersistant('chateau-carnet', {});
  const [ouv, setOuv] = useState({ hyp: false, essayer: false, retenir: false });
  const [defi, setDefi] = useState(null);
  const live = useMesuresArduino('chateau');
  const ref = useRef(null);
  const etroit = useEtroit(ref, 600);
  const nouveauDefi = () => setDefi({ ...M.tirageDefi(), rep: { qp: '', k: '' }, verifie: false, corr: false, banc: { ...INIT, source: 'defi', robinet: false, commande: 'marche', Qp: 20, k: 5, duree: 0 } });
  const changerMode = md => { setMode(md); if (md === 'defi' && !defi) nouveauDefi(); };
  const enGuide = mode === 'guide', enExplore = mode === 'explore', enDefi = mode === 'defi';
  // l'exploration a son propre banc (Bx) : les réglages du parcours ne sont pas écrasés
  const banc = enExplore ? Bx : B;
  const D = useDonnees(banc, live, fichier);
  const R = useMemo(() => calculer(banc, D.serie), [banc, D.serie]);
  const A = useAnim(R.duree);
  const guide = [g1, g2, g3][parc - 1], setGuide = [setG1, setG2, setG3][parc - 1];
  const s = D.serie;
  const prep = patch => () => setB(b => ({ ...b, source: 'demo', ecart: null, outil: 'lire', recouvre: false, vue: 'h', origineMise: false, ...patch }));
  const uA = t => (s ? s.u[indiceA(s, t)] : NaN);
  const ec = B.ecart && B.ecart.A && B.ecart.B ? { dt: B.ecart.B.t - B.ecart.A.t, dh: B.ecart.B.h - B.ecart.A.h, uA: uA(B.ecart.A.t), uB: uA(B.ecart.B.t) } : null;
  const ecartRemplissage = ec && ec.dt >= 30 && ec.dh >= 2 && ec.uA === 1 && ec.uB === 1;
  const qpCalc = ecartRemplissage ? M.borne(B.S, M.BORNES.S) * ec.dh / ec.dt : NaN;
  const qpTrouve = Number.isFinite(carnet.qp) ? carnet.qp : NaN;
  const debutRemplissage = s && s.u[indiceA(s, R.t0)] === 1 && s.u[indiceA(s, R.t0 + 40)] === 1 && s.h[indiceA(s, R.t0 + 40)] > s.h[indiceA(s, R.t0)] + 1;
  const debutVidange = s && s.u[indiceA(s, R.t0)] === 0 && s.u[indiceA(s, R.t0 + 60)] === 0 && s.h[indiceA(s, R.t0 + 60)] < s.h[indiceA(s, R.t0)] - 0.5;
  const recouvre = (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14.5, fontWeight: 700, color: '#166534', cursor: 'pointer', marginTop: 6, padding: '6px 8px', border: '2px dashed #86efac', borderRadius: 10 }}>
      <input type="checkbox" checked={B.recouvre} onChange={e => setB(b => ({ ...b, recouvre: e.target.checked }))} style={{ width: 20, height: 20 }}/>Les deux courbes se recouvrent</label>);
  const vis = (...k) => new Set(['graphe', ...k]);
  const K2 = M.DEMO_POSTE.k2, qpRef = Number.isFinite(qpTrouve) ? qpTrouve : M.DEMO_POSTE.Qp, heqCalc = (qpRef / K2) ** 2;

  // ───────────── Parcours 1 : le débit de la pompe ─────────────
  const ETAPES1 = [
    { id: 'maquette', titre: 'Le château d’eau du labo', vis: new Set(['scene']),
      texte: <>Une <strong>pompe</strong> remplit une cuve ; l’eau sort par un <strong>robinet</strong> en bas ; un <strong>capteur de pression</strong>, étalonné par vous en TP, donne la hauteur d’eau h. Les points bleus sont des mesures (ici celles d’un poste de démonstration ; en TP, les vôtres). Le modèle traduit la conservation du volume d’eau : la variation du volume, S·frac(dh|dt), est égale au débit qui entre moins le débit qui sort, Q_p·u − Q_s (S : section de la cuve en cm² ; Q_p : débit de la pompe et Q_s : débit de sortie, en mL/s ; u = 1 pompe en marche, 0 pompe arrêtée).</>,
      tache: { type: 'qcm', q: 'Robinet fermé, pompe en marche avec un débit constant : comment évolue h ?', ordreFixe: true, bonne: 1,
        options: ['h monte de plus en plus vite, car l’eau s’accumule', 'h monte en droite : sa pente reste constante', 'h monte de moins en moins vite, car la pression augmente', 'h reste constant, car l’eau ne peut pas sortir'],
        expl: 'Q_s = 0, donc S·frac(dh|dt) = Q_p : la pente frac(dh|dt) = frac(Q_p|S) est constante, le niveau monte en droite. C’est ce que montrent les points du début de l’essai 1.',
        indice: 'Robinet fermé : Q_s = 0. Que vaut alors frac(dh|dt) ?' } },
    { id: 'origine', titre: 'Placer l’origine des temps', vis: vis('scene', 'origine', 'source', 'essai'),
      texte: <>Pour comparer le modèle à une <strong>phase</strong> de la mesure, on place l’origine des temps au début de cette phase. Choisissez « Placer l’origine des temps », puis cliquez sur un des premiers points du <strong>remplissage</strong> (pompe en marche, bande orange sous le graphique). Démonstration : essai 1, de t = 0 à t ≈ 250 s.</>,
      tache: { type: 'action', ok: !!debutRemplissage && !!B.origineMise, label: 'Rétablir : essai 1 de démonstration', faire: prep({ essai: 0, t0: 0, duree: 300 }),
        consigne: debutRemplissage && B.origineMise ? '✓ Origine placée au début d’un remplissage.' : 'Placez l’origine sur un point du remplissage (la pompe tourne et le niveau monte dans la minute qui suit).' } },
    { id: 'pente', titre: 'Mesurer la pente de la droite', vis: vis('scene', 'origine', 'ecart', 'duree', 'source', 'essai'),
      texte: <>Choisissez « Mesurer un écart », puis cliquez sur deux points <strong>éloignés</strong> de la droite du remplissage : A puis B. La boîte donne Δt et Δh. Plus les points sont éloignés, plus la pente est précise (au moins 30 s et 2 cm d’écart).</>,
      tache: { type: 'action', ok: !!ecartRemplissage, label: 'Rétablir : essai 1 de démonstration', faire: prep({ essai: 0, t0: 0, duree: 300, outil: 'ecart' }),
        consigne: ecartRemplissage ? `✓ Δt = ${nb(ec.dt, 1)} s et Δh = ${nb(ec.dh, 2)} cm.` : ec ? 'A et B doivent être sur le remplissage (pompe en marche), au moins 30 s et 2 cm l’un de l’autre, B après A.' : 'Placez A puis B sur la droite du remplissage.' } },
    { id: 'qp', titre: 'Le débit de la pompe', vis: vis('scene', 'ecart', 'S', 'duree'),
      texte: <>Entre A et B : Δt = {ec ? nb(ec.dt, 1) : '…'}{NB}s et Δh = {ec ? nb(ec.dh, 2) : '…'}{NB}cm. Section de la cuve : S = {nb(B.S, 0)}{NB}cm² (cuve de démonstration : 20 cm × 20 cm ; en TP, mesurez la vôtre et changez S). Robinet fermé, tout ce que la pompe envoie reste dans la cuve : le volume gagné S·Δh, divisé par la durée Δt, est le débit de la pompe. Rappel : 1 cm³ = 1 mL.</>,
      tache: { type: 'num', q: 'Que vaut le débit Q_p de la pompe, en mL/s ?', unite: 'mL/s', vrai: qpCalc, tol: 0.03, affiche: x => nb(x, 1), cs: 2, carnet: 'débit de la pompe Q_p',
        bloque: ecartRemplissage ? null : 'Revenez à l’étape précédente : placez A et B sur la droite du remplissage.',
        surReussite: x => setCarnet(c => ({ ...c, qp: x })),
        calcul: () => ['Q_p = S × frac(Δh|Δt) (volume gagné par seconde).', `Q_p = ${nb(B.S, 0)} cm² × frac(${nb(ec.dh, 2)} cm|${nb(ec.dt, 1)} s) = ${nb(qpCalc, 1)} cm³/s = ${nb(qpCalc, 1)} mL/s.`, 'Hypothèses : section constante, robinet bien fermé, eau incompressible.'],
        pieges: ec ? [[ec.dh / ec.dt, 'Vous avez la vitesse de montée du niveau, en cm/s : multipliez-la par la section S pour avoir un débit.'], [B.S * ec.dt / ec.dh, 'Le rapport est inversé : Δh au numérateur, Δt au dénominateur.'], [qpCalc * 60 / 1000, 'C’est en L/min : la question demande des mL/s.']] : [],
        indice: 'Volume gagné : S × Δh (en cm³, c’est-à-dire en mL). Divisez par Δt.' } },
    { id: 'reglerQp', titre: 'Régler le débit du modèle', vis: vis('scene', 'Qp', 'commande', 'robinet', 'duree'),
      retenirTitre: 'Débit de la pompe et pente',
      retenir: <><SvgDebitPente/><Formule>{'Q_p = S·frac(Δh|Δt)'}</Formule><ul style={ULS}>
        <li>Robinet fermé : le niveau monte en <strong>droite</strong> ; sa pente est frac(Q_p|S).</li>
        <li>S en cm², h en cm, t en s : le débit sort en cm³/s, soit en mL/s.</li></ul></>,
      texte: <>Vous avez trouvé Q_p = {Number.isFinite(qpTrouve) ? nb(qpTrouve, 1) : '…'}{NB}mL/s. Modèle : pompe <strong>en marche</strong>, robinet <strong>fermé</strong>. Réglez Q_p sur votre valeur avec le curseur (ou les boutons − et +) : la droite orange du modèle doit recouvrir les points bleus du remplissage.</>,
      tache: { type: 'action', label: 'Rétablir : essai 1, pompe en marche, robinet fermé', faire: prep({ essai: 0, t0: 0, duree: 300, commande: 'marche', robinet: false }),
        ok: B.commande === 'marche' && !B.robinet && Number.isFinite(qpTrouve) && Math.abs(B.Qp - qpTrouve) <= 0.06 * qpTrouve,
        consigne: B.commande !== 'marche' || B.robinet ? 'Choisissez dans le modèle : pompe en marche, robinet fermé.' : Number.isFinite(qpTrouve) && Math.abs(B.Qp - qpTrouve) <= 0.06 * qpTrouve ? '✓ La droite du modèle suit les mesures.' : `Réglez Q_p près de ${Number.isFinite(qpTrouve) ? nb(qpTrouve, 1) : 'votre valeur'} mL/s.` } },
    { id: 'vidDroite', titre: 'La vidange : une droite ?', vis: vis('scene', 'origine', 'commande', 'robinet', 'sortie', 'Q0', 'Qp', 'duree', 'source', 'essai'),
      texte: <>Deuxième phase : la pompe est <strong>arrêtée</strong> et le robinet <strong>ouvert</strong>, le niveau baisse. Placez l’origine au début de la descente (démonstration : essai 1, t ≈ 300 s). Dans le modèle, choisissez pompe arrêtée, robinet ouvert et un débit de sortie <strong>constant</strong>, puis réglez Q_0 pour que la droite suive le début de la vidange.</>,
      tache: { type: 'qcm', q: 'Une droite peut-elle recouvrir toute la vidange ?', ordreFixe: true, bonne: 2,
        options: ['Oui : il suffit de bien régler Q_0', 'Oui, mais seulement si on prend un débit Q_0 nul', 'Non : la descente ralentit quand h baisse', 'Non : la descente accélère quand le niveau baisse'],
        expl: 'Les mesures forment une courbe : la pente diminue quand h diminue. Le débit de sortie n’est donc pas constant : il diminue avec la hauteur d’eau au-dessus du robinet.',
        bloque: debutVidange && B.commande === 'arret' && B.robinet && B.sortie === 'constant' ? null : 'Placez l’origine au début de la vidange, puis réglez le modèle : pompe arrêtée, robinet ouvert, débit constant (ou « Rétablir » ci-dessous).',
        indice: 'Regardez la fin de la vidange : la droite passe-t-elle au-dessus ou au-dessous des points ?' },
      bouton: { label: 'Rétablir : début de la vidange, débit constant', faire: prep({ essai: 0, t0: 300, duree: 900, commande: 'arret', robinet: true, sortie: 'constant' }) } },
    { id: 'torricelli', titre: 'La vidange par le robinet', vis: vis('scene', 'origine', 'commande', 'robinet', 'sortie', 'k', 'Q0', 'duree', 'source', 'essai'),
      texte: <>Le théorème de Bernoulli entre la surface de l’eau et la sortie du robinet donne une vitesse de sortie qui croît avec la hauteur d’eau, comme √h. Le débit de sortie suit donc le modèle de la <strong>vidange par le robinet</strong> : Q_s = k·√h (k dépend de l’ouverture du robinet). Choisissez ce modèle, réglez k à la main jusqu’à ce que la courbe orange recouvre les points, puis cochez la case.</>,
      tache: { type: 'action', label: 'Rétablir : début de la vidange', faire: prep({ essai: 0, t0: 300, duree: 900, commande: 'arret', robinet: true, sortie: 'torricelli' }),
        ok: debutVidange && B.commande === 'arret' && B.robinet && B.sortie === 'torricelli' && B.recouvre,
        consigne: !debutVidange ? 'Placez l’origine au début de la vidange.' : B.sortie !== 'torricelli' || !B.robinet || B.commande !== 'arret' ? 'Modèle : pompe arrêtée, robinet ouvert, vidange par le robinet.' : B.recouvre ? '✓ Modèle réglé à la main.' : 'Réglez k, puis cochez « Les deux courbes se recouvrent ».' },
      extra: recouvre },
    { id: 'racine', titre: 'Une droite cachée', vis: vis('scene', 'origine', 'commande', 'robinet', 'sortie', 'k', 'vue', 'duree', 'ecart'),
      retenirTitre: 'Vidange par un robinet',
      retenir: <><SvgVidange/><Formule>{'Q_s = k·sqrt(h)'}</Formule><ul style={ULS}>
        <li>Plus il y a d’eau au-dessus du robinet, plus elle sort vite : la vidange <strong>ralentit</strong>.</li>
        <li>Vidange seule : c’est √h qui décroît en droite, pas h.</li></ul></>,
      texte: <>Dans « Grandeur tracée », choisissez <strong>√h</strong> : le graphique montre maintenant la racine carrée de la hauteur, pour les mesures comme pour le modèle.</>,
      tache: { type: 'qcm', q: 'Pendant la vidange seule, comment se placent les points de √h ?', ordreFixe: true, bonne: 0,
        options: ['Sur une droite qui descend', 'Sur une courbe qui ralentit encore plus', 'Sur une droite horizontale', 'Ils sont trop dispersés pour conclure'],
        expl: 'Avec Q_s = k·√h, on montre que √h diminue proportionnellement au temps (pente frac(k|2S)). Des points alignés en √h confirment ce modèle ; une droite en h l’aurait réfuté.',
        bloque: B.vue === 'racine' ? null : 'Choisissez « √h » dans « Grandeur tracée ».', indice: 'Choisissez « √h », puis comparez les points à une règle posée sur l’écran.' } },
    { id: 'bilan1', titre: 'Le bilan du parcours 1', vis: vis('scene', 'origine', 'commande', 'robinet', 'sortie', 'k', 'Qp', 'vue', 'duree', 'source', 'essai'),
      texte: <>Vous savez mesurer le débit d’une pompe sur un enregistrement (Q_p = S·frac(Δh|Δt), robinet fermé), et choisir entre deux modèles de vidange en les confrontant aux mesures : le débit de sortie n’est pas constant, il suit k·√h. Un modèle se <strong>choisit</strong> en le comparant aux mesures, et ses paramètres se <strong>règlent</strong> à la main. Parcours suivant : « 2. L’équilibre naturel ».</>,
      tache: null },
  ];
  // ───────────── Parcours 2 : l'équilibre naturel ─────────────
  const debutEssai2 = B.source === 'demo' ? B.essai === 1 && R.t0 < 5 : s && R.t0 >= s.t[0];
  const ETAPES2 = [
    { id: 'eqPrevoir', titre: 'Pompe en marche, robinet ouvert', vis: vis('scene'), masquer: true,
      texte: <>Nouvelle situation, <strong>sans régulation</strong> : la pompe tourne sans arrêt et le robinet est ouvert. La cuve part presque vide. Les mesures sont cachées : on prévoit d’abord.</>,
      tache: { type: 'qcm', q: 'Comment va évoluer le niveau d’eau ?', ordreFixe: true, bonne: 3,
        options: ['Il monte sans fin, jusqu’à déborder de la cuve', 'Il reste au fond : l’eau sort aussitôt', 'Il monte, puis redescend jusqu’au fond', 'Il monte, puis se stabilise à un niveau'],
        expl: 'Au début, il entre plus d’eau qu’il n’en sort : le niveau monte. Mais le débit de sortie k·√h augmente avec h. Quand il devient égal au débit de la pompe, le niveau ne bouge plus : c’est l’équilibre.',
        indice: 'Que devient le débit de sortie quand le niveau monte ?' } },
    { id: 'eqCalcul', titre: 'Prévoir la hauteur d’équilibre', vis: vis('scene'), masquer: true,
      texte: <>À l’équilibre, le niveau ne varie plus : S·frac(dh|dt) = 0, donc le débit qui sort égale le débit qui entre : k·√h_éq = Q_p. Débit de la pompe (parcours 1) : Q_p = {nb(qpRef, 1)}{NB}mL/s. Pour cet essai, on a ouvert davantage le robinet ; une vidange seule à cette ouverture a donné k = {nb(K2, 1)}{NB}mL·s⁻¹·cm⁻¹ᐟ².</>,
      tache: { type: 'num', q: 'Que vaut la hauteur d’équilibre h_éq, en cm ?', unite: 'cm', vrai: heqCalc, tol: 0.03, affiche: x => nb(x, 1), cs: 2, carnet: 'hauteur d’équilibre prévue',
        calcul: () => ['k·√h_éq = Q_p, donc √h_éq = frac(Q_p|k), puis h_éq = (frac(Q_p|k))².', `√h_éq = frac(${nb(qpRef, 1)}|${nb(K2, 1)}) = ${nb(qpRef / K2, 2)} ; h_éq = ${nb(heqCalc, 1)} cm.`, 'Hypothèses : débit de pompe constant, robinet au niveau du zéro du capteur.'],
        pieges: [[qpRef / K2, 'C’est √h_éq : il reste à élever au carré.'], [Math.sqrt(qpRef / K2), 'Il faut élever frac(Q_p|k) au carré, pas en prendre la racine.'], [(K2 / qpRef) ** 2, 'Le rapport est inversé : Q_p au numérateur.']],
        indice: 'Isolez √h_éq, puis élevez au carré.' } },
    { id: 'eqVerifier', titre: 'Vérifier sur la mesure', vis: vis('scene', 'origine', 'commande', 'robinet', 'sortie', 'Qp', 'k', 'heq', 'duree', 'source', 'essai'),
      retenirTitre: 'L’équilibre naturel',
      retenir: <><SvgEquilibre/><Formule>{'h_éq = (frac(Q_p|k))²'}</Formule><ul style={ULS}>
        <li>Sans régulation, le niveau se stabilise quand le débit de sortie égale le débit de la pompe.</li>
        <li>Robinet plus ouvert (k plus grand) : équilibre plus bas.</li></ul></>,
      texte: <>Mesures de l’essai 2 (démonstration) : pompe toujours en marche, robinet plus ouvert. Modèle : pompe en marche, robinet ouvert, vidange par le robinet, Q_p = {nb(qpRef, 1)}{NB}mL/s et k = {nb(K2, 1)}. La ligne verte pointillée est la hauteur d’équilibre du modèle : le niveau mesuré s’en approche-t-il ? Retouchez k si besoin, puis cochez la case quand les courbes se recouvrent.</>,
      tache: { type: 'action', label: 'Rétablir : essai 2, pompe en marche, robinet ouvert', faire: prep({ essai: 1, t0: 0, duree: 0, commande: 'marche', robinet: true, sortie: 'torricelli', Qp: Math.round(qpRef * 2) / 2, k: K2 }),
        ok: !!debutEssai2 && B.commande === 'marche' && B.robinet && B.sortie === 'torricelli' && B.recouvre,
        consigne: !debutEssai2 ? 'Choisissez l’essai 2 (origine au début).' : B.commande !== 'marche' || !B.robinet || B.sortie !== 'torricelli' ? 'Modèle : pompe en marche, robinet ouvert, vidange par le robinet.' : B.recouvre ? '✓ L’équilibre du modèle correspond à celui des mesures.' : 'Réglez k, puis cochez « Les deux courbes se recouvrent ».' },
      extra: recouvre },
    { id: 'eqK', titre: 'Ouvrir plus le robinet', vis: vis('scene', 'commande', 'robinet', 'sortie', 'Qp', 'k', 'heq', 'duree'),
      texte: <>Faites varier k et regardez la ligne verte de l’équilibre (k plus grand : robinet plus ouvert).</>,
      tache: { type: 'qcm', q: 'Si on double k sans changer la pompe, que devient h_éq ?', ordreFixe: true, bonne: 1,
        options: ['Il est divisé par 2', 'Il est divisé par 4', 'Il est multiplié par 2', 'Il ne change pas'],
        expl: 'h_éq = (frac(Q_p|k))² : doubler k divise frac(Q_p|k) par 2, donc h_éq par 2² = 4.', indice: 'h_éq dépend du carré de frac(Q_p|k).' } },
    { id: 'bilan2', titre: 'Le bilan du parcours 2', vis: vis('scene', 'origine', 'commande', 'robinet', 'sortie', 'Qp', 'k', 'heq', 'duree', 'source', 'essai'),
      texte: <>Sans aucune régulation, une cuve vidée par un robinet atteint d’elle-même une <strong>hauteur d’équilibre</strong>, h_éq = (frac(Q_p|k))², là où le débit sortant égale le débit de la pompe. Elle ne dépend pas de la hauteur de départ. Parcours suivant : « 3. Tout ou rien ».</>,
      tache: null },
  ];
  // ───────────── Parcours 3 : tout ou rien ─────────────
  const sb = s ? s.bas : NaN, sh = s ? s.haut : NaN;
  const seuilsCopies = Number.isFinite(sb) && Number.isFinite(sh) && Math.abs(B.bas - sb) <= 0.5 && Math.abs(B.haut - sh) <= 0.5;
  const unSeuil = B.commande === 'tor' && B.bas === B.haut;
  const ETAPES3 = [
    { id: 'torModele', titre: 'Le modèle régule à son tour', vis: vis('scene', 'origine', 'commande', 'seuils', 'robinet', 'sortie', 'Qp', 'k', 'duree', 'source', 'essai'),
      texte: <>Essai 1 de démonstration, après l’ouverture du robinet : le programme de la carte régule en tout ou rien avec un <strong>seuil bas</strong> et un <strong>seuil haut</strong> (lignes pointillées). Donnez au modèle la commande « tout ou rien » et les mêmes seuils que le programme{Number.isFinite(sb) ? ` (${nb(sb, 1)} et ${nb(sh, 1)} cm)` : ''}, robinet ouvert, vidange par le robinet, avec vos Q_p et k du parcours 1. Placez l’origine au début d’une descente (démonstration : t ≈ 300 s).</>,
      tache: { type: 'action', label: 'Rétablir : essai 1 à partir de 300 s', faire: prep({ essai: 0, t0: 300, duree: 0, commande: 'tor', robinet: true, sortie: 'torricelli', bas: 5, haut: 24 }),
        ok: B.commande === 'tor' && B.robinet && B.sortie === 'torricelli' && seuilsCopies && debutVidange,
        consigne: B.commande !== 'tor' ? 'Pompe du modèle : « tout ou rien ».' : !seuilsCopies ? 'Mettez au modèle les seuils du programme.' : !debutVidange ? 'Placez l’origine au début d’une descente.' : '✓ Comparez les cycles du modèle et de la mesure.' } },
    { id: 'torDurees', titre: 'Montée et descente', vis: vis('scene', 'origine', 'ecart', 'commande', 'seuils', 'robinet', 'sortie', 'Qp', 'k', 'duree', 'source', 'essai'),
      retenirTitre: 'Comparer un modèle à la mesure',
      retenir: <><ul style={ULS}>
        <li>On place l’origine au début d’une phase, le modèle part de la hauteur mesurée.</li>
        <li>On règle les paramètres à la main ; un écart qui reste révèle une <strong>hypothèse</strong> à revoir (section, robinet, pompe).</li></ul></>,
      texte: <>Avec « Mesurer un écart », comparez la durée d’une montée (pompe en marche) et celle d’une descente, entre les deux seuils.</>,
      tache: { type: 'qcm', q: 'Pourquoi la montée et la descente n’ont-elles pas la même durée ?', ordreFixe: true, bonne: 2,
        options: ['Parce que le capteur mesure moins bien quand le niveau descend', 'Parce que la pompe ralentit quand le niveau monte dans la cuve', 'Montée : gain de Q_p − Q_s ; descente : perte de Q_s seul', 'Elles ont toujours la même durée : erreur de mesure'],
        expl: 'Pendant la montée, la cuve gagne Q_p − Q_s (le robinet reste ouvert) ; pendant la descente, elle perd Q_s seulement. Ces deux débits n’ont aucune raison d’être égaux : les durées diffèrent, et dépendent aussi de l’écart des seuils.',
        indice: 'Écrivez S·frac(dh|dt) pendant la montée (u = 1), puis pendant la descente (u = 0).' } },
    { id: 'torEq', titre: 'Quand la pompe ne s’arrête plus', vis: vis('scene', 'commande', 'seuils', 'robinet', 'sortie', 'Qp', 'k', 'heq', 'duree'),
      texte: <>Gardez la régulation à deux seuils et ouvrez beaucoup le robinet dans le modèle (augmentez k) jusqu’à ce que la ligne verte de l’équilibre passe <strong>sous le seuil haut</strong>.</>,
      tache: { type: 'qcm', q: 'Que fait alors la régulation ?', ordreFixe: true, bonne: 3,
        options: ['Elle oscille plus vite qu’avant entre les deux seuils', 'Elle s’arrête : la pompe ne redémarre plus jamais', 'Elle oscille alors autour du seuil bas', 'La pompe tourne sans fin, h se fige à h_éq'],
        expl: 'Le niveau ne peut pas dépasser h_éq, même pompe en marche : il n’atteint jamais le seuil haut, donc la pompe ne s’arrête plus. Une régulation TOR suppose que la pompe puisse remplir plus vite que le robinet ne vide.',
        bloque: B.commande === 'tor' && B.robinet && B.sortie === 'torricelli' && Number.isFinite(R.heq) && R.heq < B.haut ? null : 'Régulation à deux seuils, robinet ouvert : augmentez k jusqu’à ce que la ligne verte passe sous le seuil haut.',
        indice: 'Le niveau peut-il monter au-dessus de la hauteur d’équilibre ?' } },
    { id: 'torUn', titre: 'Un seul seuil', vis: vis('scene', 'origine', 'commande', 'seuils', 'robinet', 'sortie', 'Qp', 'k', 'duree', 'source', 'essai'),
      texte: <>Essai 3 de démonstration : le programme n’a qu’un <strong>seul seuil</strong> (seuil bas = seuil haut = 15 cm). Mettez le même seuil au modèle, puis regardez la bande « pompe » sous le graphique une fois le seuil atteint (durée affichée : 2 min, origine vers t = 150 s).</>,
      tache: { type: 'qcm', q: 'Que fait la pompe une fois le seuil atteint ?', ordreFixe: true, bonne: 0,
        options: ['Elle s’arrête et repart sans cesse', 'Elle s’arrête pour de bon : le niveau est atteint', 'Elle tourne sans arrêt, car le robinet est ouvert', 'Elle ralentit pour garder exactement le niveau voulu'],
        expl: 'Au-dessus du seuil on coupe, en dessous on remet en marche : la moindre vague ou fluctuation de la mesure fait basculer le relais à presque chaque mesure (toutes les 0,5 s). Le relais s’use très vite. Deux seuils écartés évitent cela.',
        bloque: unSeuil ? null : 'Donnez au modèle un seul seuil (seuil bas = seuil haut), ou « Rétablir » ci-dessous.',
        indice: 'Regardez la bande orange « pompe » : combien de fois change-t-elle en une minute ?' },
      bouton: { label: 'Rétablir : essai 3, un seuil à 15 cm', faire: prep({ essai: 2, t0: 150, duree: 120, commande: 'tor', robinet: true, sortie: 'torricelli', bas: 15, haut: 15 }) } },
    { id: 'bilan3', titre: 'Le bilan du parcours 3', vis: TOUT,
      retenirTitre: 'Tout ou rien sur un château d’eau',
      retenir: <><SvgTorCuve/><ul style={ULS}>
        <li>Deux seuils : montée (Q_p − Q_s) et descente (Q_s) n’ont pas la même durée.</li>
        <li>Il faut h_éq au-dessus du seuil haut ; un seul seuil fait claquer le relais.</li></ul></>,
      texte: <>Vous savez confronter une régulation tout ou rien réelle à un modèle : mêmes seuils, mêmes débits, cycles comparés. Vous savez aussi pourquoi les durées de montée et de descente diffèrent, pourquoi l’équilibre doit être au-dessus du seuil haut, et pourquoi un seul seuil fait claquer le relais. En TP, faites la même chose avec vos propres mesures : bouton « Comparer à un modèle » de la page Arduino.</>,
      tache: null },
  ];
  const ETAPES = [ETAPES1, ETAPES2, ETAPES3][parc - 1];
  const idx = Math.min(guide.etape, ETAPES.length - 1), et = ETAPES[idx];
  // les étapes à bouton « Rétablir » sans tâche action le montrent sous la carte
  const fin = parc < 3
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
    const q = M.lireNb(defi.rep.qp), k = M.lireNb(defi.rep.k);
    const okQ = Number.isFinite(q) && Math.abs(q - defi.Qp) <= M.TOL_DEFI * defi.Qp, okK = Number.isFinite(k) && Math.abs(k - defi.k) <= M.TOL_DEFI * defi.k;
    const msg = [];
    if (!Number.isFinite(q) || !Number.isFinite(k)) msg.push('Écrivez deux nombres (virgule ou point).');
    else {
      if (!okQ) msg.push(Math.abs(q * 60 / 1000 - defi.Qp) < M.TOL_DEFI * defi.Qp ? 'Q_p : votre valeur semble en L/min ; la réponse est demandée en mL/s.' : `Q_p trop ${q > defi.Qp ? 'grand' : 'petit'} : réglez le modèle (pompe en marche, robinet fermé) sur le remplissage, ou mesurez la pente avec A et B.`);
      if (!okK) msg.push(`k trop ${k > defi.k ? 'grand' : 'petit'} : placez l’origine au début de la vidange (pompe arrêtée, robinet ouvert, vidange par le robinet) et réglez k jusqu’au recouvrement.`);
    }
    const ok = okQ && okK;
    setDefi(d => ({ ...d, verifie: true, ok, msg: ok ? `✓ Bravo : Q_p = ${nb(defi.Qp, 1)} mL/s et k = ${nb(defi.k, 2)} mL·s⁻¹·cm⁻¹ᐟ² (tolérance 10 %).` : msg.join(' ') }));
    noterD(ok);
  };
  const voletDefi = defi && (<div>
    <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}><Pic n="target"/>Défi : retrouver les réglages d’un poste</div>
    <div style={{ fontSize: 14.5, lineHeight: 1.55, color: KIT.txt, marginBottom: 8 }}>Sur ce poste, de section S = <strong>{defi.S}{NB}cm²</strong>, la pompe a rempli la cuve robinet fermé jusqu’à {defi.haut}{NB}cm, puis elle s’est arrêtée et on a ouvert le robinet à t = {defi.tOuvre}{NB}s. Réglez le modèle sur ces mesures, puis donnez le débit de la pompe <strong>Q_p</strong> (en mL/s) et le réglage du robinet <strong>k</strong> (en mL·s⁻¹·cm⁻¹ᐟ²), à 10 % près.</div>
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
      {[['qp', 'Q_p =', 'mL/s'], ['k', 'k =', 'mL·s⁻¹·cm⁻¹ᐟ²']].map(([c, l, u]) => <label key={c} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 15 }}>{indicesProfond(l)}
        <input value={defi.rep[c]} onChange={e => setDefi(d => ({ ...d, rep: { ...d.rep, [c]: e.target.value }, verifie: false, corr: false }))} aria-label={c === 'qp' ? 'Débit de la pompe' : 'Réglage du robinet k'} inputMode="decimal"
          style={{ width: 100, fontSize: 15, padding: '6px 8px', border: `1.5px solid ${KIT.bord}`, borderRadius: 8 }}/>{u}</label>)}
    </div>
    <IndiceDefi>Q_p : pompe en marche, robinet fermé, réglez la droite du modèle sur le remplissage (ou Q_p = S·frac(Δh|Δt)). k : origine au début de la vidange, pompe arrêtée, robinet ouvert, vidange par le robinet, réglez k jusqu’au recouvrement.</IndiceDefi>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
      <button onClick={verifierDefi} style={styleBouton(true, '#15803d')}>Vérifier</button>
      <button onClick={nouveauDefi} style={styleBouton(false)}><Pic n="refresh"/>Nouveau défi</button>
      {defi.verifie && !defi.ok && <button onClick={() => setDefi(d => ({ ...d, corr: !d.corr }))} style={styleBouton(false, '#b45309')}>{defi.corr ? 'Masquer la correction' : 'Voir la correction'}</button>}
    </div>
    {defi.verifie && <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: defi.ok ? '#15803d' : '#dc2626' }}>{indicesProfond(defi.ok ? defi.msg : `✗ ${defi.msg}`)}</div>}
    <VoirCorrection visible={defi.verifie && !defi.ok && defi.corr}>
      <div style={{ fontSize: 14, lineHeight: 1.6 }}>{indicesProfond(<>Remplissage : pente frac(Q_p|S) = {nb(defi.Qp / defi.S, 4)}{NB}cm/s, donc Q_p = {defi.S} × {nb(defi.Qp / defi.S, 4)} = <strong>{nb(defi.Qp, 1)}{NB}mL/s</strong>. Vidange de {defi.haut} à 4 cm en {nb(M.dureeVidange(defi.haut, 4, { S: defi.S, k: defi.k, hR: 0 }), 0)}{NB}s : t = frac(2S(√h_1 − √h_2)|k), donc <strong>k = {nb(defi.k, 2)}</strong>. Hypothèses : section constante, débit de pompe constant, robinet au niveau du zéro du capteur.</>)}</div>
    </VoirCorrection>
  </div>);

  // ───────────── panneaux ─────────────
  const hypotheses = indicesProfond(
    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: KIT.txt, lineHeight: 1.55 }}>
      <li><strong>Section constante</strong> : la cuve est un pavé droit (un vrai jerrican a des bords arrondis et une poignée : sa section varie un peu avec la hauteur).</li>
      <li><strong>Débit de pompe indépendant de la hauteur</strong> : vrai si le tuyau débouche au-dessus de l’eau et si la hauteur à vaincre change peu ; à discuter avec vos mesures (une pompe débite moins quand elle doit monter l’eau plus haut).</li>
      <li><strong>Fluide incompressible</strong> : 1 mL d’eau qui entre fait monter le niveau de frac(1|S) cm, quelle que soit la hauteur.</li>
      <li><strong>Vidange par le robinet</strong> : Q_s = k·√h, conséquence du théorème de Bernoulli entre la surface et la sortie (k = C_d·a·√(2g), a : section du robinet, C_d : coefficient de débit, supposé constant). Le débit de sortie « constant » est l’autre modèle, à confronter aux mesures.</li>
      <li><strong>Hauteur comptée depuis le robinet</strong> : dans k·√h, h est la hauteur d’eau au-dessus du robinet. Si le robinet n’est pas au niveau du zéro du capteur, réglez sa hauteur dans l’exploration (« Hauteur du robinet »).</li>
      <li><strong>Capteur linéaire</strong> : la pression mesurée vaut ρ·g·h au-dessus de la pression atmosphérique ; la carte calcule h avec la droite d’étalonnage que vous avez tracée vous-mêmes. La simulation n’étalonne rien à votre place.</li>
      <li><strong>Commande</strong> : la carte mesure et décide toutes les 0,5 s ; le relais est supposé idéal. Le modèle « tout ou rien » applique la même règle que le programme Regulation_niveau.</li>
      <li><strong>Démonstration</strong> : un poste simulé (cuve 20 cm × 20 cm, petites vagues quand la pompe verse, mesure à un quantum près). Ses valeurs sont inventées ; un vrai poste en donnera d’autres.</li>
    </ul>);
  const panneauHypo = <div style={{ ...styleBoite, marginTop: 10 }}><Section titre="Hypothèses du modèle" ouvert={ouv.hyp} onBascule={() => setOuv(o => ({ ...o, hyp: !o.hyp }))}>{hypotheses}</Section></div>;
  const aEssayer = (
    <Section titre="À essayer (questions pour explorer)" ouvert={ouv.essayer} onBascule={() => setOuv(o => ({ ...o, essayer: !o.essayer }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
        <li>Pompe « comme la vraie pompe » : le modèle suit-il toute la régulation, cycle après cycle ? Sinon, quel paramètre faut-il retoucher ?</li>
        <li>Débit de sortie constant ou vidange par le robinet : lequel recouvre la descente de vos mesures ? Tracez √h pour trancher.</li>
        <li>Changez la section S de 10 % : qu’est-ce qui change sur le modèle, et qu’est-ce qui ne change pas ?</li>
        <li>Rapprochez les deux seuils jusqu’à n’en faire qu’un : que devient la bande « pompe » ?</li>
      </ul>)}
    </Section>);
  const retenirExplore = (
    <Section titre="À retenir (idées clés)" ouvert={ouv.retenir} onBascule={() => setOuv(o => ({ ...o, retenir: !o.retenir }))}>
      {indicesProfond(<ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.7 }}>
        <li>Bilan de volume : S·frac(dh|dt) = Q_p·u − Q_s ; robinet fermé, Q_p = S × pente.</li>
        <li>Vidange par le robinet : Q_s = k·√h ; c’est √h qui décroît en droite.</li>
        <li>Pompe en marche et robinet ouvert : équilibre à h_éq = (frac(Q_p|k))².</li>
        <li>Tout ou rien : montée et descente durent des temps différents ; h_éq doit dépasser le seuil haut.</li>
      </ul>)}
    </Section>);
  const lienArduino = <div style={{ fontSize: 14, color: KIT.txt2, lineHeight: 1.5, marginTop: 10, padding: '8px 12px', borderRadius: 12, background: '#f0f9ff', border: '1px solid #bae6fd' }}>
    En TP : ouvrez la page <a href="arduino-direct.html?tp=chateau" target="paillasse-arduino">Arduino en direct · château d’eau</a>, branchez la carte, puis cliquez sur « Comparer à un modèle » : vos mesures arrivent ici en direct.</div>;

  // banc du parcours : éléments visibles de l'étape ; un bouton « Rétablir » pour les étapes à QCM bloqué
  const banGuide = et && (
    <div>
      <Banc B={B} setB={setB} D={D} R={R} live={live} vis={et.vis} setFichier={setFichier} etroit={etroit} masquerMesures={!!et.masquer} extra={et.extra || null}/>
      {et.bouton && <div style={{ marginTop: 8 }}><button onClick={et.bouton.faire} style={styleBouton(false, '#0f766e')}>{et.bouton.label}</button></div>}
    </div>);

  return (
    <div ref={ref} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleChateau/>
      <style>{`
        .chl-l1 { display: grid; align-items: start; gap: 12px; margin-bottom: 12px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 1000px) { .chl-l1 { grid-template-columns: minmax(300px, 0.8fr) minmax(0, 1.5fr); } }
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
          {[[1, '1. Le débit de la pompe'], [2, '2. L’équilibre naturel'], [3, '3. Tout ou rien']].map(([k, n]) => <button key={k} onClick={() => setParc(k)} style={styleBouton(parc === k, ORANGE_GUIDE)}>{n}{[g1, g2, g3][k - 1].etape > 0 ? ` (étape ${[g1, g2, g3][k - 1].etape + 1})` : ''}</button>)}
        </div>
        <div className="chl-l1">
          <div>
            <CarteParcours rang={parc} total={3} key={parc} etapes={ETAPES} etat={guide} setEtat={setGuide} fin={fin}/>
            {et.vis.has('scene') && et.vis.has('graphe') && <div style={{ marginTop: 10 }}><SceneAnimee B={B} R={R} A={A} live={live} D={D}/></div>}
          </div>
          <div>{et.vis.has('graphe') ? banGuide : <SceneAnimee B={B} R={R} A={A} live={live} D={D}/>}</div>
        </div>
        {idx >= ETAPES.length - 1 && <>{lienArduino}{panneauHypo}</>}
      </>}
      {enExplore && <div className="chl-ex">
        <Banc B={Bx} setB={setBx} D={D} R={R} live={live} vis={new Set([...TOUT, 'hR', 'heq'])} setFichier={setFichier} tCur={A.t} etroit={etroit}/>
        <div className="chl-l1" style={{ marginTop: 10, marginBottom: 0 }}>
          <SceneAnimee B={Bx} R={R} A={A} live={live} D={D}/>
          <div style={{ ...styleBoite, padding: 10, fontSize: 14, color: KIT.txt, lineHeight: 1.55 }}>
            <strong>Comment s’en servir</strong>
            {indicesProfond(<ol style={{ margin: '6px 0 0', paddingLeft: 20 }}>
              <li>Choisissez l’essai, puis « Placer l’origine des temps » au début de la phase à étudier : le modèle part de la hauteur mesurée à cet instant.</li>
              <li>Choisissez la pompe et le robinet du modèle, puis réglez Q_p, k ou Q_0 à la main jusqu’à ce que la courbe orange recouvre les points bleus.</li>
              <li>« Pompe : comme la vraie pompe » fait suivre au modèle l’état mesuré de la pompe : on compare alors seulement la cuve et le robinet.</li>
              <li>Jouez le modèle : la cuve se remplit et se vide comme lui.</li>
            </ol>)}
            {!live.essais.length && lienArduino}
          </div>
        </div>
        <div style={{ maxWidth: 980, margin: '10px auto 0' }}>{aEssayer}{retenirExplore}{panneauHypo}</div>
      </div>}
      {enDefi && defi && <div>
        <div style={{ ...styleBoite, marginBottom: 10 }}>{indicesProfond(voletDefi)}<SuiviDefi cle={`${SIM_ID}:defi.poste`} etat={suiviD}/></div>
        <Banc B={bancD} setB={setBancD} D={Ddefi} R={Rdefi} live={live} vis={new Set(['graphe', 'origine', 'ecart', 'vue', 'duree', 'commande', 'robinet', 'sortie', 'Qp', 'k', 'Q0'])} setFichier={() => {}} etroit={etroit}/>
        {panneauHypo}
      </div>}
    </div>
  );
}
