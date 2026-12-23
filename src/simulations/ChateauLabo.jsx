import { useSignalerMode, modeOuverture } from "../suivi";
import { useState, useMemo, useRef } from "react";
import { cardStyle, useEtatPersistant, KIT, stylePetitBouton, styleBoite, Section, OngletExercices } from "../commun";
import * as M from "./chateauLaboModele";
import { useMesuresArduino } from "./chateauLaboMesures";
import { GrapheBanc, StyleChateau } from "./ChateauLaboScene";
import { useEtroit } from "./exploAnim";
import { imprimerPage, MSG_FENETRE_BLOQUEE } from "../impression";

// ====================================================
// SIM 435 — « Le château d'eau du labo : modèle et mesure » (terminale STL, SPCL, Systèmes et procédés, chapitre Régulation).
//  UN SEUL ÉCRAN, voulu très simple (Nils, 23 déc. 2026 : élèves de STL, pas de calcul inutile) :
//   la mesure (page Arduino en direct, mesures collées d'un tableur, ou exemple) face au modèle ;
//   débit de la pompe mesuré par l'élève et débit du robinet à régler (tous deux en L/h), bouton « Ajuster automatiquement ».
//  Le modèle applique le programme de la carte (tout ou rien) et reste entre les seuils.
//  Les anciens parcours et défi ont été retirés à sa demande ; les exercices restent.
// ====================================================
const SIM_ID = 435, COUL = M.COUL, nb = M.nbf, NB = M.NB;
const DEMO = { titres: M.TITRES_DEMO, essais: M.essaisDemo() };
const FENETRE = 60;   // secondes affichées à partir du départ du modèle
const tpDeLUrl = () => { try { return new URLSearchParams(window.location.search).get('tp') || ''; } catch { return ''; } };
const enLh = mLs => mLs * 3.6;   // 1 mL/s = 3,6 L/h

// mesures collées ou lues dans un fichier : sans ligne de titres, les colonnes sont t ; h (; pompe), ou celles de la page Arduino
function lireMesures(texte) {
  const d = M.lireFichier(texte);
  if (!d.essais.length) return null;
  const n = d.essais[0].lignes[0].length;
  const titres = d.titres || (n >= 5 ? M.TITRES_DEMO : n === 3 ? 't (s);h (cm);Pompe (0/1)' : 't (s);h (cm)');
  return M.colonnes(titres).h < 0 ? null : { titres, essais: d.essais };
}
function telechargerExemple() {
  const lignes = DEMO.essais[0].lignes.map(l => `${l[0]};${l[3]};${l[4]}`.replace(/\./g, ','));
  const url = URL.createObjectURL(new Blob(['\uFEFF' + ['t (s);h (cm);Pompe (0/1)', ...lignes].join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = 'exemple-mesures-chateau-eau.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const champ = { fontSize: 20, fontWeight: 700, padding: '8px 10px', border: `1.5px solid ${KIT.bord}`, borderRadius: 8, width: 120, textAlign: 'center', color: KIT.txt, background: '#fff' };
const titreCarte = { fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 8 };
const petit = { fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5, marginTop: 6 };

export function SimulationChateauLabo() {
  modeOuverture('chateau2-guide-p1');
  useSignalerMode('explore');
  const [tpUrl] = useState(() => tpDeLUrl() === 'chateau');
  const [source, setSource] = useState(tpUrl ? 'carte' : 'demo');
  const [colle, setColle] = useState(null), [texte, setTexte] = useState(''), [erreur, setErreur] = useState('');
  const [essai, setEssai] = useState(-1);
  const [depart, setDepart] = useState(null);                       // instant choisi d'un clic (null : automatique)
  const [montage, setMontage] = useEtatPersistant('chateau3-montage', { S: 400, bas: 19, haut: 20 });
  const [mesurePompe, setMesurePompe] = useState('');               // débit de la pompe mesuré par l'élève, en L/h
  const [robinet, setRobinet] = useState(150);                      // L/h
  const [retard, setRetard] = useState(0);                           // retard de la pompe (s)
  const [auto, setAuto] = useState(null);                           // résultat de l'ajustement automatique
  const [bloque, setBloque] = useState({ section: false, pompe: false, robinet: false, retard: false });   // valeurs que l'ajustement ne doit pas modifier
  const [ouvert, setOuvert] = useState(false);
  const [bloquee, setBloquee] = useState(false);                     // fenêtre d'impression bloquée par le navigateur
  const live = useMesuresArduino('chateau');
  const ref = useRef(null);
  const etroit = useEtroit(ref, 600);

  // ── la série à comparer ──
  const src = useMemo(() => (source === 'carte' ? (live.essais.length ? { titres: live.titres, essais: live.essais } : null) : source === 'colle' ? colle : DEMO), [source, live.titres, live.essais, colle]);
  const iEssai = !src ? 0 : essai >= 0 && essai < src.essais.length ? essai : source === 'demo' ? 0 : src.essais.length - 1;
  const serie = useMemo(() => {
    if (!src) return null;
    const col = M.colonnes(src.titres);
    if (col.h < 0) return null;
    const s = M.serieDepuis(src.essais[iEssai], col);
    return s.t.length ? s : null;
  }, [src, iEssai]);
  // seuils envoyés par la carte (ou présents dans le fichier) ; sinon ceux du montage
  const bas = serie && Number.isFinite(serie.bas) ? serie.bas : montage.bas;
  const haut = serie && Number.isFinite(serie.haut) ? serie.haut : montage.haut;
  const S = M.borne(Number(montage.S), M.BORNES.S);
  const pompe = useMemo(() => (serie ? M.pompeDeduite(serie, bas, haut) : null), [serie, bas, haut]);

  // ── le modèle ──
  const tape = M.lireNb(mesurePompe);
  const Qp = auto ? auto.Qp : tape > 0 ? tape / 3.6 : NaN;           // mL/s
  const Qs = auto ? auto.Qs : robinet / 3.6;
  const tau = auto ? auto.tau : retard;
  // départ du modèle : la dernière mise en marche laissant une minute de mesures, sinon la première
  const t0 = useMemo(() => {
    if (!serie) return 0;
    if (depart !== null && depart >= serie.t[0] && depart <= serie.t[serie.t.length - 1]) return depart;
    const marches = serie.t.filter((_, i) => i && pompe[i] === 1 && pompe[i - 1] === 0);
    const avant = marches.filter(t => t <= serie.t[serie.t.length - 1] - FENETRE);
    return avant.length ? avant[avant.length - 1] : marches.length ? marches[0] : serie.t[0];
  }, [serie, pompe, depart]);
  // les cycles que l'on peut comparer : un par mise en marche de la pompe
  const cycles = useMemo(() => (serie ? serie.t.filter((t, i) => i && pompe[i] === 1 && pompe[i - 1] === 0 && serie.t[serie.t.length - 1] - t >= 5) : []), [serie, pompe]);
  const avantT0 = cycles.filter(t => t < t0 - 0.1), apresT0 = cycles.filter(t => t > t0 + 0.1);
  const rang = cycles.filter(t => t <= t0 + 0.1).length;
  const modele = useMemo(() => {
    if (!serie || !Number.isFinite(Qp)) return null;
    let i = 0; while (i + 1 < serie.t.length && serie.t[i] < t0) i++;
    // le modèle applique lui-même le programme de la carte : il monte pompe en marche, descend pompe arrêtée, entre les deux seuils
    const marge = tau > 0 ? 0.5 : 0, h0 = haut > bas ? Math.min(haut + marge, Math.max(bas - marge, serie.h[i])) : serie.h[i];
    const duree = Math.min(FENETRE, serie.t[serie.t.length - 1] - serie.t[i]);
    return M.simuler({ S: auto ? auto.S : S, Qp, sortie: 'constant', Q0: Qs, hR: 0, robinet: Qs > 0 }, { h0, duree, commande: 'tor', u0: pompe[i], bas, haut, strict: true, retard: tau });
  }, [serie, pompe, t0, S, auto, Qp, Qs, tau, bas, haut]);

  // réglage à la main après un ajustement : on garde les autres valeurs trouvées (le modèle ne disparaît pas)
  const regler = q => { const v = Math.max(0, Math.min(600, Math.round(q))); setRobinet(v); setAuto(a => a && { ...a, Qs: v / 3.6, modifie: true }); };
  const reglerRetard = x => { const v = Math.max(0, Math.min(M.RETARD_MAX, Math.round(x * 10) / 10)); setRetard(v); setAuto(a => a && { ...a, tau: v, modifie: true }); };
  const ajuster = () => {
    if (bloque.pompe && !(tape > 0)) { setErreur('Saisissez le débit de la pompe avant de le bloquer.'); return; }
    const r = serie && M.ajuster(serie, S, bas, haut, { Qp: bloque.pompe ? tape / 3.6 : undefined, Qs: bloque.robinet ? robinet / 3.6 : undefined, S: bloque.section, tau: bloque.retard ? retard : undefined }, [t0, t0 + FENETRE]);
    const libre = !r && bloque.pompe && serie && M.ajuster(serie, S, bas, haut, { S: bloque.section, tau: bloque.retard ? retard : undefined }, [t0, t0 + FENETRE]);
    setAuto(r); setErreur(r ? '' : libre ? 'Avec cette pompe, le niveau ne pourrait pas monter aussi vite. Vérifiez votre mesure et la section.' : 'Pas encore assez de mesures : attendez au moins une montée et une descente complètes.');
    if (r) { setRobinet(Math.round(enLh(r.Qs))); setRetard(Math.round(r.tau * 10) / 10); }
  };
  const nouvellesDonnees = s => { setSource(s); setEssai(-1); setDepart(null); setAuto(null); setErreur(''); };
  const charger = t => {
    const d = lireMesures(t);
    if (!d) { setErreur('Mesures non reconnues : une ligne par mesure, avec le temps (s) puis la hauteur h (cm).'); return; }
    setColle(d); nouvellesDonnees('colle');
  };
  const ouvrirFichier = ev => {
    const f = ev.target.files && ev.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => charger(String(r.result)); r.readAsText(f); ev.target.value = '';
  };
  // feuille à imprimer : le graphique tel qu'il est affiché, et les réglages du modèle
  const imprimer = () => {
    const svg = ref.current && ref.current.querySelector('svg.chl-graphe'); if (!svg) return;
    const lignes = [['Section du récipient', `${nb(auto ? auto.S : S, 0)}${NB}cm²`], ['Seuils de la carte', `${nb(bas, 1)}${NB}cm et ${nb(haut, 1)}${NB}cm`],
      ...(modele ? [['Débit de la pompe', `${nb(enLh(Qp), 0)}${NB}L/h`], ['Débit du robinet', `${nb(enLh(Qs), 0)}${NB}L/h`], ['Retard de la pompe', `${nb(tau, 1)}${NB}s`]] : [])];
    const ok = imprimerPage({ titre: 'Château d’eau : mesures et modèle',
      corps: `<h1>Château d’eau : mesures${modele ? ' et modèle' : ''}</h1><p>Nom : ……………………………… &nbsp; Classe : ………… &nbsp; Date : …………</p>${svg.outerHTML}<table>${lignes.map(([n, v]) => `<tr><th>${n}</th><td>${v}</td></tr>`).join('')}</table>`,
      styleSup: '@page{size:A4 landscape;margin:10mm} h1{font-size:16pt;margin:0 0 4px} p{margin:4px 0} svg{display:block;width:auto!important;max-width:100%!important;height:118mm;margin:0 auto;-webkit-print-color-adjust:exact;print-color-adjust:exact} table{border-collapse:collapse;margin:6px auto 0;font-size:11pt} th,td{border:1px solid #94a3b8;padding:3px 10px;text-align:left}' });
    setBloquee(!ok);
  };
  const bouton = (actif) => ({ ...stylePetitBouton(actif, '#334155'), minHeight: 40, fontSize: 14.5 });
  const ecart = auto && tape > 0 && !bloque.pompe ? Math.abs(tape / 3.6 - auto.Qp) / auto.Qp * 100 : null;
  const arretee = source === 'carte' && live.statut === 'arrete';
  const caseBloquer = (cle, nom) => <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 14, color: KIT.txt, minHeight: 32, cursor: 'pointer' }}>
    <input type="checkbox" checked={bloque[cle]} onChange={e => { setBloque(b => ({ ...b, [cle]: e.target.checked })); setAuto(null); if (auto && cle === 'pompe') setErreur(''); }} style={{ width: 20, height: 20 }}/>{nom}</label>;

  return (
    <div ref={ref} style={{ ...cardStyle, textAlign: 'left' }}>
      <StyleChateau/>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, flexWrap: 'wrap' }}><OngletExercices simId={SIM_ID}/></div>
      <h2 style={{ margin: '6px 0', fontSize: 20, color: KIT.txt, fontWeight: 700 }}>Le modèle suit-il votre mesure ?</h2>
      <div style={{ fontSize: 15, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Indiquez la section de votre récipient et le débit de la pompe que vous avez mesurés, puis réglez le robinet jusqu’à ce que les <strong>descentes</strong> se superposent. Comparez ensuite les <strong>montées</strong>.</div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>Mesures :</span>
        <button type="button" onClick={() => nouvellesDonnees('carte')} style={bouton(source === 'carte')}>Page Arduino (en direct)</button>
        <button type="button" onClick={() => nouvellesDonnees('colle')} style={bouton(source === 'colle')}>Les miennes (tableur)</button>
        <button type="button" onClick={() => nouvellesDonnees('demo')} style={bouton(source === 'demo')}>Exemple</button>
        {src && src.essais.length > 1 && <select aria-label="Essai" value={iEssai} onChange={e => { setEssai(Number(e.target.value)); setDepart(null); setAuto(null); }} style={{ minHeight: 40, fontSize: 14.5, borderRadius: 8, border: `1px solid ${KIT.bord}`, padding: '4px 8px', maxWidth: '100%' }}>
          {src.essais.map((e, i) => <option key={i} value={i}>{e.nom || `Essai ${i + 1}`}</option>)}</select>}
      </div>

      {source === 'carte' && (!serie || arretee) && <div role="status" style={{ ...styleBoite, padding: 12, marginBottom: 8, fontSize: 14.5, background: '#fff7ed' }}>
        {arretee ? 'Mesures arrêtées. ' : 'En attente des mesures. '}
        <a href={`${import.meta.env.BASE_URL || '/'}arduino-direct.html?tp=chateau`} target="paillasse-arduino">Ouvrez la page Arduino</a>, branchez la carte, puis gardez cette page ouverte.</div>}

      {source === 'colle' && <div style={{ ...styleBoite, padding: 10, marginBottom: 8 }}>
        <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Copiez les colonnes dans votre tableur (temps en s, hauteur en cm), puis collez-les ici :
          <textarea value={texte} onChange={e => setTexte(e.target.value)} rows={4} placeholder={'0\t19,1\n0,5\t19,2\n1\t19,3'} style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 4, fontSize: 14, fontFamily: 'ui-monospace, monospace', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, padding: 8 }}/></label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" onClick={() => charger(texte)} style={bouton(true)}>Tracer mes mesures</button>
          <label style={{ ...bouton(false), display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>Ouvrir un fichier…<input type="file" accept=".csv,.txt,text/csv,text/plain" onChange={ouvrirFichier} style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }}/></label>
          <button type="button" onClick={telechargerExemple} style={bouton(false)}>Télécharger un fichier exemple</button>
        </div>
      </div>}
      {erreur && source === 'colle' && !serie && <div role="alert" style={{ color: '#dc2626', fontWeight: 700, fontSize: 14, marginBottom: 8 }}>{erreur}</div>}

      {serie && (source !== 'colle' || colle) && <>
        <GrapheBanc serie={serie} t0={t0} modele={modele} duree={FENETRE} outil="lire" etroit={etroit}/>
        {cycles.length > 1 && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', marginTop: 6 }}>
          <button type="button" onClick={() => setDepart(avantT0[avantT0.length - 1])} disabled={!avantT0.length} style={{ ...bouton(false), opacity: avantT0.length ? 1 : 0.4 }}>◀ Cycle précédent</button>
          <span role="status" aria-live="polite" style={{ fontSize: 14.5, color: KIT.txt, minWidth: 130, textAlign: 'center' }}>{rang ? <>Cycle <strong>{rang}</strong> sur {cycles.length}</> : <>Avant le 1er cycle</>}</span>
          <button type="button" onClick={() => setDepart(apresT0[0])} disabled={!apresT0.length} style={{ ...bouton(false), opacity: apresT0.length ? 1 : 0.4 }}>Cycle suivant ▶</button>
          {source === 'carte' && depart !== null && <button type="button" onClick={() => setDepart(null)} style={bouton(false)}>Revenir au direct</button>}
        </div>}
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <button type="button" onClick={imprimer} style={bouton(false)}>Imprimer le graphique</button>
          {bloquee && <div role="alert" style={{ ...petit, color: '#dc2626', fontWeight: 700 }}>{MSG_FENETRE_BLOQUEE}</div>}
        </div>
        <div style={{ ...petit, marginTop: 4 }}>Le modèle applique le même programme que la carte (marche à {nb(bas, 0)}{NB}cm, arrêt à {nb(haut, 0)}{NB}cm). L’eau réagit un peu après la carte (le retard), d’où les dépassements. S’il prend de l’avance ou du retard, un débit est à revoir.</div>
      </>}

      <div style={{ display: 'grid', gap: 10, gridTemplateColumns: etroit ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', marginTop: 12 }}>
        <div style={{ ...styleBoite, padding: 12 }}>
          <div style={titreCarte}>1. Section du récipient (mesurée)</div>
          <label><input type="number" inputMode="decimal" value={montage.S} onChange={e => { setMontage(m => ({ ...m, S: e.target.value === '' ? '' : Number(e.target.value) })); setAuto(null); }} aria-label="Section du récipient, en centimètres carrés" style={champ}/> cm²</label>
          <div style={petit}>Valeur supposée au départ : 400{NB}cm². Mesurez la vôtre (longueur × largeur à l’intérieur). Si un débit est bloqué, l’ajustement peut la corriger de 20{NB}% au plus.</div>
          {caseBloquer('section', 'Bloquer à ma mesure')}
        </div>
        <div style={{ ...styleBoite, padding: 12 }}>
          <div style={titreCarte}>2. Débit de la pompe (mesuré)</div>
          <label><input value={mesurePompe} onChange={e => { setMesurePompe(e.target.value); setAuto(null); }} inputMode="decimal" placeholder="320" aria-label="Débit de la pompe mesuré, en litres par heure" style={champ}/> L/h</label>
          <div style={petit}>{tape > 0 ? '' : 'Saisissez votre mesure pour afficher le modèle. '}Mesure en kg/s ? Pour l’eau, 1{NB}kg/s = 3600{NB}L/h.</div>
          {caseBloquer('pompe', 'Bloquer à ma mesure')}
        </div>
        <div style={{ ...styleBoite, padding: 12 }}>
          <div style={titreCarte}>3. Débit du robinet (à régler)</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => regler(robinet - 5)} aria-label="Diminuer le débit du robinet" style={{ ...bouton(false), minWidth: 44, fontSize: 20 }}>−</button>
            <span style={{ ...champ, width: 80, display: 'inline-block' }}>{robinet}</span>
            <button type="button" onClick={() => regler(robinet + 5)} aria-label="Augmenter le débit du robinet" style={{ ...bouton(false), minWidth: 44, fontSize: 20 }}>+</button>
            <span>L/h</span>
          </div>
          <input type="range" min={0} max={600} step={5} value={robinet} onChange={e => regler(Number(e.target.value))} aria-label="Débit du robinet en litres par heure" style={{ width: '100%', minHeight: 34, accentColor: COUL.mod }}/>
          {caseBloquer('robinet', 'Bloquer cette valeur')}
        </div>
        <div style={{ ...styleBoite, padding: 12 }}>
          <div style={titreCarte}>4. Retard de la pompe</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => reglerRetard(tau - 0.1)} aria-label="Diminuer le retard de la pompe" style={{ ...bouton(false), minWidth: 44, fontSize: 20 }}>−</button>
            <span style={{ ...champ, width: 80, display: 'inline-block' }}>{nb(tau, 1)}</span>
            <button type="button" onClick={() => reglerRetard(tau + 0.1)} aria-label="Augmenter le retard de la pompe" style={{ ...bouton(false), minWidth: 44, fontSize: 20 }}>+</button>
            <span>s</span>
          </div>
          <div style={petit}>Temps entre l’ordre de la carte et la réaction de l’eau. Plus il est grand, plus le niveau dépasse les seuils.</div>
          {caseBloquer('retard', 'Bloquer cette valeur')}
        </div>
        <div style={{ ...styleBoite, padding: 12, gridColumn: '1 / -1' }}>
          <div style={titreCarte}>5. Vérifiez</div>
          <button type="button" onClick={ajuster} disabled={!serie} style={{ ...bouton(true), opacity: serie ? 1 : 0.5 }}>Ajuster automatiquement</button>
          {erreur && serie && <div role="alert" style={{ ...petit, color: '#dc2626', fontWeight: 700 }}>{erreur}</div>}
          {auto ? <div role="status" style={{ ...petit, color: KIT.txt }}>{auto.modifie ? 'Réglages retouchés' : 'Meilleurs réglages'} : {Math.abs(auto.S - S) >= 1 && <>section <strong>{nb(auto.S, 0)}{NB}cm²</strong> (vous : {nb(S, 0)}), </>}pompe <strong>{nb(enLh(auto.Qp), 0)}{NB}L/h</strong>{bloque.pompe ? ' (bloquée)' : ''}, robinet <strong>{nb(enLh(auto.Qs), 0)}{NB}L/h</strong>{bloque.robinet ? ' (bloqué)' : ''}, retard <strong>{nb(auto.tau, 1)}{NB}s</strong>.{ecart !== null && <> Écart avec votre mesure de la pompe : <strong>{nb(ecart, 0)}{NB}%</strong>.</>}{Math.abs(auto.S - S) >= M.MARGE_S * S - 0.5 && <> La section est à la limite des 20{NB}% : vérifiez vos mesures.</>}</div>
            : <div style={petit}>Le bouton lit la durée de vos montées et descentes et règle ce qui n’est pas bloqué.</div>}
        </div>
      </div>

      <div style={{ ...styleBoite, marginTop: 10 }}>
        <Section titre="Réglages du montage (professeur)" ouvert={ouvert} onBascule={() => setOuvert(o => !o)}>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 14, color: KIT.txt }}>
            {[['bas', 'Seuil bas', 'cm'], ['haut', 'Seuil haut', 'cm']].map(([k, n, u]) => <label key={k}>{n} <input type="number" value={montage[k]} onChange={e => { setMontage(m => ({ ...m, [k]: e.target.value === '' ? '' : Number(e.target.value) })); setAuto(null); }} style={{ ...champ, fontSize: 15, width: 90, padding: '4px 8px' }}/> {u}</label>)}
          </div>
          <div style={petit}>Les seuils envoyés par la carte remplacent ceux-ci. Le modèle suppose une section et des débits constants.</div>
        </Section>
      </div>
    </div>
  );
}
