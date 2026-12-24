import { useState, useMemo, useRef } from "react";
import { useSignalerMode, modeOuverture } from "../suivi";
import { cardStyle, KIT, stylePetitBouton, styleBoite } from "../commun";
import * as M from "./regulTempModele";
import { lireFichier, nbf, lireNb, COUL, NB } from "./chateauLaboModele";
import { useMesuresArduino } from "./chateauLaboMesures";
import { useEtroit } from "./exploAnim";
import { imprimerPage, MSG_FENETRE_BLOQUEE } from "../impression";

// ====================================================
// SIM 492 — « L’enceinte chauffée du labo : modèle et mesure » (terminale STL, SPCL, régulation).
//  Même principe que le château d’eau (435), un seul écran : la mesure (page Arduino en direct, colonnes collées, ou exemple)
//  face au modèle ; vitesses de montée et de descente lues sur la courbe, retard ; « Ajuster automatiquement » avec cases « Bloquer ».
// ====================================================
const nb = nbf;
const DEMO = { titres: M.TITRES_DEMO, essais: M.essaisDemo() };
const FENETRE = 600;   // secondes affichées au plus à partir du départ du modèle
const tpDeLUrl = () => { try { return new URLSearchParams(window.location.search).get('tp') || ''; } catch { return ''; } };
const champ = { fontSize: 20, fontWeight: 700, padding: '8px 10px', border: `1.5px solid ${KIT.bord}`, borderRadius: 8, width: 100, textAlign: 'center', color: KIT.txt, background: '#fff' };
const titreCarte = { fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 8 };
const petit = { fontSize: 13.5, color: KIT.txt2, lineHeight: 1.5, marginTop: 6 };

// mesures collées : avec la ligne de titres, ou sans (colonnes de la page Arduino, ou t ; T)
function lireMesures(texte) {
  const d = lireFichier(texte);
  if (!d.essais.length) return null;
  const n = d.essais[0].lignes[0].length;
  const titres = d.titres || (n >= 5 ? M.TITRES_DEMO : n === 4 ? 't (s);Consigne (°C);T (°C);Chauffage (0/1)' : n === 3 ? 't (s);T (°C);Chauffage (0/1)' : 't (s);T (°C)');
  const col = M.colonnes(titres);
  return col.t < 0 || col.T < 0 ? null : { titres, essais: d.essais };
}

function Graphe({ serie, i0, modele, etroit }) {
  const W = 800, H = etroit ? 560 : 400, fs = etroit ? 24 : 14, gx = etroit ? 70 : 52, gd = 14, gh = etroit ? 44 : 30, hB = etroit ? 16 : 11, gb = fs * 2.6 + 2 * hB + 16;
  const t0 = serie.t[i0], fin = Math.min(FENETRE, Math.max(60, serie.t[serie.t.length - 1] - t0)), xmin = -Math.min(t0 - serie.t[0], fin * 0.08);
  const dans = r => r >= xmin && r <= fin;
  const vals = [...serie.T.filter((_, i) => dans(serie.t[i] - t0)), ...(modele ? modele.T.filter((_, i) => modele.t[i] <= fin) : []), serie.bas, serie.haut].filter(Number.isFinite);
  const ymin = Math.floor(Math.min(...vals) - 0.5), ymax = Math.ceil(Math.max(...vals) + 0.5);
  const pw = W - gx - gd, ph = H - gh - gb;
  const X = r => gx + (r - xmin) / (fin - xmin) * pw, Y = v => gh + ph - (v - ymin) / (ymax - ymin) * ph;
  const pasDe = (e, k, choix) => choix.find(p => e / p <= k) || choix[choix.length - 1];
  const px = pasDe(fin, etroit ? 4 : 8, [10, 20, 30, 60, 120, 300]), py = pasDe(ymax - ymin, 6, [0.5, 1, 2, 5, 10]);
  const gX = [], gY = [];
  for (let v = 0; v <= fin; v += px) gX.push(v);
  for (let v = Math.ceil(ymin / py) * py; v <= ymax; v += py) gY.push(v);
  const idx = serie.t.map((_, i) => i).filter(i => dans(serie.t[i] - t0)), saut = Math.max(1, Math.ceil(idx.length / 350));
  const bandes = (t, u, decal, y, coul) => {
    const r = []; let d = null;
    for (let i = 0; i < t.length; i++) {
      const x = t[i] - decal, on = u[i] === 1 && dans(x);
      if (on && d === null) d = x;
      if (!on && d !== null) { r.push([d, Math.min(x, fin)]); d = null; }
    }
    if (d !== null) r.push([d, Math.min(fin, t[t.length - 1] - decal)]);
    return r.map(([a, b], i) => <rect key={i} x={X(a)} y={y} width={Math.max(1, X(b) - X(a))} height={hB} fill={coul}/>);
  };
  const yB = gh + ph + fs * 2.6;
  return <svg className="rtl-graphe" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Température mesurée et température du modèle au cours du temps" style={{ width: '100%', height: 'auto', display: 'block', background: '#fff', borderRadius: 10, fontFamily: 'system-ui, sans-serif' }}>
    {gY.map(v => <g key={v}><line x1={gx} x2={W - gd} y1={Y(v)} y2={Y(v)} stroke={COUL.grille}/><text x={gx - 6} y={Y(v) + fs / 3} fontSize={fs} textAnchor="end" fill={COUL.txt2}>{nb(v, py < 1 ? 1 : 0)}</text></g>)}
    {gX.map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={gh} y2={gh + ph} stroke={COUL.grille}/><text x={X(v)} y={gh + ph + fs * 1.2} fontSize={fs} textAnchor="middle" fill={COUL.txt2}>{v}</text></g>)}
    <text x={8} y={fs + 4} fontSize={fs} fontWeight="700" fill={COUL.txt}>T (°C)</text>
    <text x={W - gd} y={gh + ph + fs * 2.35} fontSize={fs} textAnchor="end" fill={COUL.txt2}>temps (s)</text>
    <g fontSize={fs} fontWeight="700">
      <circle cx={W * 0.34} cy={fs * 0.75} r={etroit ? 7 : 4.5} fill={COUL.mes}/><text x={W * 0.34 + 12} y={fs + 4} fill={COUL.mes}>mesure</text>
      {modele && <><line x1={W * 0.55} x2={W * 0.55 + 30} y1={fs * 0.75} y2={fs * 0.75} stroke={COUL.mod} strokeWidth="4"/><text x={W * 0.55 + 38} y={fs + 4} fill={COUL.mod}>modèle</text></>}
    </g>
    {[...new Set([serie.bas, serie.haut])].filter(Number.isFinite).map(v => <line key={v} x1={gx} x2={W - gd} y1={Y(v)} y2={Y(v)} stroke={COUL.bas} strokeWidth="1.5" strokeDasharray="8 5"/>)}
    {idx.filter((_, k) => k % saut === 0).map(i => <circle key={i} cx={X(serie.t[i] - t0)} cy={Y(serie.T[i])} r={etroit ? 4.5 : 3} fill={COUL.mes}/>)}
    {modele && <path data-modele="1" d={modele.t.filter(r => r <= fin).map((r, i) => `${i ? 'L' : 'M'}${X(r).toFixed(1)} ${Y(modele.T[i]).toFixed(1)}`).join('')} fill="none" stroke={COUL.mod} strokeWidth={etroit ? 4 : 2.6}/>}
    <text x={gx - 6} y={yB + hB} fontSize={fs * 0.85} textAnchor="end" fill={COUL.mes}>lampe</text>
    {bandes(serie.t, serie.u, t0, yB, COUL.mes)}
    {modele && bandes(modele.t, modele.u, 0, yB + hB + 5, COUL.mod)}
  </svg>;
}

export function SimulationRegulTempLabo() {
  modeOuverture('regultemp-libre');
  useSignalerMode('explore');
  const [source, setSource] = useState(() => (tpDeLUrl() === 'regulation' ? 'carte' : 'demo'));
  const [colle, setColle] = useState(null), [texte, setTexte] = useState(''), [erreur, setErreur] = useState('');
  const [essai, setEssai] = useState(-1);
  const [depart, setDepart] = useState(null);
  const [saisie, setSaisie] = useState({ Ta: '20', vm: '2', vd: '1', retard: '0' });   // réglages du modèle, tels que saisis
  const [bloque, setBloque] = useState({ Ta: true, vm: false, vd: false, retard: false });
  const [ajuste, setAjuste] = useState(null);   // dernier ajustement : { ecart }
  const [bloquee, setBloquee] = useState(false);
  const live = useMesuresArduino('regulation');
  const ref = useRef(null);
  const etroit = useEtroit(ref, 600);

  const src = useMemo(() => (source === 'carte' ? (live.essais.length ? { titres: live.titres, essais: live.essais } : null) : source === 'colle' ? colle : DEMO), [source, live.titres, live.essais, colle]);
  const iEssai = !src ? 0 : essai >= 0 && essai < src.essais.length ? essai : src.essais.length - 1;
  const lue = useMemo(() => {
    if (!src) return null;
    const col = M.colonnes(src.titres);
    if (col.T < 0 || col.t < 0) return null;
    const s = M.serieDepuis(src.essais[iEssai], col);
    return s.t.length > 1 ? s : null;
  }, [src, iEssai]);
  // seuils : ceux envoyés par la carte ; sinon (colonnes t ; T) les extrêmes de la courbe, et la lampe déduite d'eux
  const serie = useMemo(() => {
    if (!lue) return null;
    if (Number.isFinite(lue.bas) && Number.isFinite(lue.haut)) return lue;
    const bas = 32, haut = 35;
    let u = NaN;
    return { ...lue, bas, haut, u: lue.u.map((x, i) => (x === 0 || x === 1 ? x : (lue.T[i] < bas ? (u = 1) : lue.T[i] > haut ? (u = 0) : u))) };
  }, [lue]);
  const cycles = useMemo(() => (serie ? M.allumages(serie).filter(i => serie.t[serie.t.length - 1] - serie.t[i] >= 20) : []), [serie]);
  // départ : le dernier allumage qui laisse au moins la moitié des mesures suivantes à comparer
  const i0 = useMemo(() => {
    if (!serie) return 0;
    if (depart !== null && cycles.includes(depart)) return depart;
    if (!cycles.length) return 0;
    const fin = serie.t[serie.t.length - 1], assez = cycles.filter(i => fin - serie.t[i] >= Math.min(FENETRE, (fin - serie.t[cycles[0]]) * 0.6));
    return assez.length ? assez[assez.length - 1] : cycles[0];
  }, [serie, cycles, depart]);
  const rang = cycles.indexOf(i0) + 1;

  const reglages = useMemo(() => {
    const r = { Ta: lireNb(saisie.Ta), vm: lireNb(saisie.vm), vd: lireNb(saisie.vd), retard: lireNb(saisie.retard) };
    return r.vm > 0 && r.vm <= 60 && r.vd > 0 && r.vd <= 60 && r.retard >= 0 && r.retard <= M.RETARD_MAX && Number.isFinite(r.Ta) && serie && r.Ta < serie.bas ? r : null;
  }, [saisie, serie]);
  const modele = useMemo(() => {
    if (!serie || !reglages || !cycles.length) return null;
    const duree = Math.min(FENETRE, serie.t[serie.t.length - 1] - serie.t[i0]);
    return M.simuler(M.versModele(reglages, serie.bas, serie.haut), { T0: serie.T[i0], duree, bas: serie.bas, haut: serie.haut });
  }, [serie, reglages, i0, cycles]);

  const regler = (cle, v) => { setSaisie(s => ({ ...s, [cle]: v })); setAjuste(null); setErreur(''); };
  const pas = (cle, d, dec) => { const v = lireNb(saisie[cle]); regler(cle, nb(Math.max(cle === 'retard' ? 0 : 0.1, (Number.isFinite(v) ? v : 0) + d), dec)); };
  const ajuster = () => {
    const depuis = reglages || { Ta: 20, vm: 2, vd: 1, retard: 0 };
    const fin = serie ? Math.min(serie.t[serie.t.length - 1], serie.t[i0] + FENETRE) : 0;
    const r = serie && cycles.length ? M.ajuster(serie, i0, fin, depuis, bloque) : null;
    if (!r) { setErreur('Pas encore assez de mesures : attendez au moins une montée et une descente après la première extinction de la lampe.'); return; }
    setSaisie({ Ta: nb(r.Ta, 1), vm: nb(r.vm, 2), vd: nb(r.vd, 2), retard: nb(r.retard, 0) });
    setAjuste({ ecart: r.ecart }); setErreur('');
  };
  const nouvellesDonnees = s => { setSource(s); setEssai(-1); setDepart(null); setAjuste(null); setErreur(''); };
  const charger = t => {
    const d = lireMesures(t);
    if (!d) { setErreur('Mesures non reconnues : une ligne par mesure, avec le temps (s) puis la température T (°C).'); return; }
    setColle(d); nouvellesDonnees('colle');
  };
  const ouvrirFichier = ev => {
    const f = ev.target.files && ev.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => charger(String(r.result)); r.readAsText(f); ev.target.value = '';
  };
  const imprimer = () => {
    const svg = ref.current && ref.current.querySelector('svg.rtl-graphe'); if (!svg) return;
    const lignes = [['Seuils de la carte', `${nb(serie.bas, 1)}${NB}°C et ${nb(serie.haut, 1)}${NB}°C`], ...(modele ? [['Température de la pièce', `${saisie.Ta}${NB}°C`], ['Vitesse de montée', `${saisie.vm}${NB}°C/min`], ['Vitesse de descente', `${saisie.vd}${NB}°C/min`], ['Retard', `${saisie.retard}${NB}s`]] : [])];
    const ok = imprimerPage({ titre: 'Enceinte chauffée : mesures et modèle',
      corps: `<h1>Enceinte chauffée : mesures et modèle</h1><p>Nom : ……………………………… &nbsp; Classe : ………… &nbsp; Date : …………</p>${svg.outerHTML}<table>${lignes.map(([n, v]) => `<tr><th>${n}</th><td>${v}</td></tr>`).join('')}</table>`,
      styleSup: '@page{size:A4 landscape;margin:10mm} h1{font-size:16pt;margin:0 0 4px} p{margin:4px 0} svg{display:block;width:auto!important;max-width:100%!important;height:118mm;margin:0 auto;-webkit-print-color-adjust:exact;print-color-adjust:exact} table{border-collapse:collapse;margin:6px auto 0;font-size:11pt} th,td{border:1px solid #94a3b8;padding:3px 10px;text-align:left}' });
    setBloquee(!ok);
  };
  const bouton = actif => ({ ...stylePetitBouton(actif, '#334155'), minHeight: 40, fontSize: 14.5 });
  const arretee = source === 'carte' && live.statut === 'arrete';
  const carteReglage = (cle, titre, unite, d, dec, aide) => <div style={{ ...styleBoite, padding: 12 }}>
    <div style={titreCarte}>{titre}</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => pas(cle, -d, dec)} aria-label={`Diminuer : ${titre}`} style={{ ...bouton(false), minWidth: 44, fontSize: 20 }}>−</button>
      <input value={saisie[cle]} onChange={e => regler(cle, e.target.value)} inputMode="decimal" data-reglage={cle} aria-label={`${titre}, en ${unite}`} style={champ}/>
      <button type="button" onClick={() => pas(cle, d, dec)} aria-label={`Augmenter : ${titre}`} style={{ ...bouton(false), minWidth: 44, fontSize: 20 }}>+</button>
      <span>{unite}</span>
    </div>
    <div style={petit}>{aide}</div>
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 14, color: KIT.txt, minHeight: 32, cursor: 'pointer' }}>
      <input type="checkbox" data-bloquer={cle} checked={bloque[cle]} onChange={e => { setBloque(b => ({ ...b, [cle]: e.target.checked })); setAjuste(null); }} style={{ width: 20, height: 20 }}/>Bloquer cette valeur</label>
  </div>;

  return (
    <div ref={ref} style={{ ...cardStyle, textAlign: 'left' }}>
      <h2 style={{ margin: '6px 0', fontSize: 20, color: KIT.txt, fontWeight: 700 }}>Le modèle suit-il votre mesure ?</h2>
      <div style={{ fontSize: 15, color: KIT.txt2, marginBottom: 10, lineHeight: 1.5 }}>Lisez sur votre courbe la vitesse de <strong>montée</strong> (lampe allumée) et de <strong>descente</strong> (lampe éteinte), saisissez-les, puis comparez le modèle à la mesure.</div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: KIT.txt2 }}>Mesures :</span>
        <button type="button" onClick={() => nouvellesDonnees('carte')} style={bouton(source === 'carte')}>Page Arduino (en direct)</button>
        <button type="button" onClick={() => nouvellesDonnees('colle')} style={bouton(source === 'colle')}>Les miennes (tableur)</button>
        <button type="button" onClick={() => nouvellesDonnees('demo')} style={bouton(source === 'demo')}>Exemple</button>
        {src && src.essais.length > 1 && <select aria-label="Essai" value={iEssai} onChange={e => { setEssai(Number(e.target.value)); setDepart(null); setAjuste(null); }} style={{ minHeight: 40, fontSize: 14.5, borderRadius: 8, border: `1px solid ${KIT.bord}`, padding: '4px 8px', maxWidth: '100%' }}>
          {src.essais.map((e, i) => <option key={i} value={i}>{e.nom || `Essai ${i + 1}`}</option>)}</select>}
      </div>

      {source === 'carte' && (!serie || arretee) && <div role="status" style={{ ...styleBoite, padding: 12, marginBottom: 8, fontSize: 14.5, background: '#fff7ed' }}>
        {arretee ? 'Mesures arrêtées. ' : 'En attente des mesures. '}
        <a href={`${import.meta.env.BASE_URL || '/'}arduino-direct.html?tp=regulation`} target="paillasse-arduino">Ouvrez la page Arduino</a>, branchez la carte, puis gardez cette page ouverte.</div>}

      {source === 'colle' && <div style={{ ...styleBoite, padding: 10, marginBottom: 8 }}>
        <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: KIT.txt2, marginBottom: 4 }}>Copiez les colonnes dans votre tableur (avec la ligne de titres), puis collez-les ici :
          <textarea value={texte} onChange={e => setTexte(e.target.value)} rows={4} placeholder={'t (s)\tSeuil bas (°C)\tSeuil haut (°C)\tT (°C)\tChauffage (0/1)'} style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 4, fontSize: 14, fontFamily: 'ui-monospace, monospace', borderRadius: 8, border: `1.5px solid ${KIT.bord}`, padding: 8 }}/></label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" onClick={() => charger(texte)} style={bouton(true)}>Tracer mes mesures</button>
          <label style={{ ...bouton(false), display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>Ouvrir un fichier…<input type="file" accept=".csv,.txt,text/csv,text/plain" onChange={ouvrirFichier} style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }}/></label>
        </div>
      </div>}
      {erreur && !serie && <div role="alert" style={{ color: '#dc2626', fontWeight: 700, fontSize: 14, marginBottom: 8 }}>{erreur}</div>}

      {serie && <>
        <Graphe serie={serie} i0={i0} modele={modele} etroit={etroit}/>
        {serie.bas === serie.haut && <div role="status" data-un-seuil="1" style={{ ...petit, color: '#9a3412', fontWeight: 700 }}>Avec un seul seuil, la température bouge trop peu pour que les vitesses soient fiables : réglez le modèle sur un essai à deux seuils (programme B).</div>}
        {!cycles.length && <div role="status" style={petit}>Le modèle s’affichera après une extinction puis un rallumage de la lampe.</div>}
        {cycles.length > 1 && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', marginTop: 6 }}>
          <button type="button" onClick={() => setDepart(cycles[rang - 2])} disabled={rang <= 1} style={{ ...bouton(false), opacity: rang > 1 ? 1 : 0.4 }}>◀ Cycle précédent</button>
          <span role="status" style={{ fontSize: 14.5, color: KIT.txt, minWidth: 130, textAlign: 'center' }}>Départ : cycle <strong>{rang}</strong> sur {cycles.length}</span>
          <button type="button" onClick={() => setDepart(cycles[rang])} disabled={rang >= cycles.length} style={{ ...bouton(false), opacity: rang < cycles.length ? 1 : 0.4 }}>Cycle suivant ▶</button>
        </div>}
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <button type="button" onClick={imprimer} style={bouton(false)}>Imprimer le graphique</button>
          {bloquee && <div role="alert" style={{ ...petit, color: '#dc2626', fontWeight: 700 }}>{MSG_FENETRE_BLOQUEE}</div>}
        </div>
        <div style={petit}>Le modèle applique le même programme que la carte ({serie.bas < serie.haut ? <>lampe allumée à {nb(serie.bas, 1)}{NB}°C, éteinte à {nb(serie.haut, 1)}{NB}°C</> : <>consigne {nb(serie.bas, 1)}{NB}°C</>}). La température réagit après la carte (le retard), d’où les dépassements.</div>
      </>}

      <div style={{ display: 'grid', gap: 10, gridTemplateColumns: etroit ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))', marginTop: 12 }}>
        {carteReglage('vm', '1. Vitesse de montée (lue)', '°C/min', 0.1, 2, 'Pente de la courbe quand la lampe chauffe : ΔT / Δt entre les deux seuils.')}
        {carteReglage('vd', '2. Vitesse de descente (lue)', '°C/min', 0.1, 2, 'Pente quand la lampe est éteinte : l’enceinte perd de la chaleur vers la pièce.')}
        {carteReglage('retard', '3. Retard', 's', 1, 0, 'Temps entre l’ordre de la carte et la réaction du capteur. Plus il est grand, plus les seuils sont dépassés.')}
        {carteReglage('Ta', '4. Température de la pièce (mesurée)', '°C', 0.5, 1, 'L’enceinte perd d’autant plus de chaleur qu’elle est plus chaude que la pièce.')}
        <div style={{ ...styleBoite, padding: 12, gridColumn: '1 / -1' }}>
          <div style={titreCarte}>5. Vérifiez</div>
          <button type="button" onClick={ajuster} disabled={!serie} data-ajuster="1" style={{ ...bouton(true), opacity: serie ? 1 : 0.5 }}>Ajuster automatiquement</button>
          {erreur && serie && <div role="alert" style={{ ...petit, color: '#dc2626', fontWeight: 700 }}>{erreur}</div>}
          {ajuste ? <div role="status" data-ajuste="1" style={{ ...petit, color: KIT.txt }}>Meilleurs réglages trouvés : montée <strong>{saisie.vm}{NB}°C/min</strong>, descente <strong>{saisie.vd}{NB}°C/min</strong>, retard <strong>{saisie.retard}{NB}s</strong>. Écart moyen avec la mesure : <strong>{nb(ajuste.ecart, 2)}{NB}°C</strong>.</div>
            : <div style={petit}>Le bouton règle ce qui n’est pas bloqué.</div>}
          {!reglages && serie && <div role="alert" style={{ ...petit, color: '#dc2626' }}>Saisissez des valeurs positives ; la pièce doit être plus froide que le seuil bas.</div>}
        </div>
      </div>
    </div>
  );
}
