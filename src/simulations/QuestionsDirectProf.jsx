import { useState, useEffect, useCallback } from "react";
import { KIT, styleBouton, stylePetitBouton, styleBoite } from "../commun";
import { Pic } from "../Pictos";
import { TexteDirect } from "./TexteDirect";
import { BANQUE_DIRECT, versQuestion } from "./directBanque";
import { LETTRES, TOLERANCE_DEFAUT_PCT, lireNombre, estJuste, melanger, repartitionQcm, statsNum, ecrireNombre, graduations,
  seanceActive, creerSeance, terminerSeance, questionsDe, ajouterQuestion, majQuestion, supprimerQuestion, reponsesDe } from "./direct";

// ═══════════════════════════════════════════════════════════════════════════
//  ONGLET « QUESTIONS EN DIRECT » du suivi professeur (supabase/26-questions-direct.sql).
//  Le professeur lance une séance, prépare des questions (QCM ou réponse numérique), les ouvre une par une, voit les réponses
//  arriver (identifiants sur SON écran seulement), ferme, puis affiche la correction. La vue « Projeter » est anonyme.
//  Pendant qu'une question est ouverte, la projection n'affiche que le nombre de réponses (pas de résultats : ils
//  influenceraient les élèves). Le site interroge le serveur toutes les 2 s tant qu'une question est ouverte.
// ═══════════════════════════════════════════════════════════════════════════
const ACCENT = '#0b4f94', VERT = '#15803d', GRIS = '#475569';
const champ = { padding: '8px 10px', fontSize: 14.5, borderRadius: 12, border: `1px solid ${KIT.bord}`, boxSizing: 'border-box', font: 'inherit' };
const ETATS = { prete: ['Prête', '#475569', '#e2e8f0'], ouverte: ['Ouverte', '#14532d', '#bbf7d0'], fermee: ['Fermée', '#7c2d12', '#fed7aa'], corrigee: ['Corrigée', '#1e3a8a', '#bfdbfe'] };
const messageErreur = e => (/direct_(seances|questions|reponses)|PGRST20|404/.test(e?.message || '') ? 'Cette fonction n’est pas encore installée sur le serveur (script supabase/26-questions-direct.sql).' : (e?.message || 'Erreur'));

// ── Histogramme d'un QCM (même rendu sur l'écran du professeur et à la projection) ──
function Histo({ q, comptes, total, marquer, gros }) {
  const max = Math.max(1, ...comptes);
  return (
    <div role="list" aria-label="Répartition des réponses" style={{ display: 'grid', gap: gros ? 14 : 8 }}>
      {q.choix.map((c, i) => {
        const bon = marquer && i === q.bonne;
        return (
          <div role="listitem" key={i} style={{ display: 'grid', gridTemplateColumns: `${gros ? 56 : 34}px 1fr`, gap: 10, alignItems: 'center', padding: gros ? '8px 10px' : '4px 6px', borderRadius: 14, border: bon ? `4px solid ${VERT}` : '4px solid transparent', background: bon ? '#f0fdf4' : 'transparent' }}>
            <b style={{ fontSize: gros ? 34 : 18, textAlign: 'center', color: bon ? VERT : GRIS }}>{LETTRES[i]}</b>
            <div>
              <div style={{ fontSize: gros ? 26 : 15, marginBottom: 4 }}><TexteDirect t={c} />{bon && <b style={{ color: VERT, marginLeft: 12, fontSize: gros ? 24 : 13.5 }}>✓ Bonne réponse</b>}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1, minWidth: 0 }}><div style={{ height: gros ? 30 : 16, width: `${(comptes[i] / max) * 100}%`, minWidth: comptes[i] ? 6 : 0, background: bon ? VERT : ACCENT, borderRadius: 8, transition: 'width .4s' }} /></div>
                <span style={{ fontWeight: 800, fontSize: gros ? 26 : 14, flex: 'none', whiteSpace: 'nowrap', minWidth: gros ? 150 : 80 }}>{comptes[i]}{total ? ` (${Math.round((100 * comptes[i]) / total)} %)` : ''}</span>
              </div>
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

// ── Projection : plein écran, anonyme ──
function Projection({ q, reponses, nbEleves, onFermer, actions }) {
  useEffect(() => { const f = e => { if (e.key === 'Escape') onFermer(); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [onFermer]);
  const comptes = q.type === 'qcm' ? repartitionQcm(reponses, q.choix.length) : null;
  const n = reponses.length, resultats = q.etat === 'fermee' || q.etat === 'corrigee';
  return (
    <div role="dialog" aria-modal="true" aria-label="Projection de la question" style={{ position: 'fixed', inset: 0, zIndex: 3000, background: '#fff', color: '#0f172a', overflow: 'auto', padding: 'clamp(16px, 3vw, 48px)', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ fontSize: 'clamp(26px, 3.6vw, 52px)', fontWeight: 800, lineHeight: 1.3 }}><TexteDirect t={q.enonce} /></div>
      {q.type === 'qcm' && !resultats && (
        <div style={{ display: 'grid', gap: 14 }}>
          {q.choix.map((c, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '64px 1fr', alignItems: 'center', gap: 12, fontSize: 'clamp(22px, 3vw, 40px)', padding: '10px 16px', border: '3px solid #cbd5e1', borderRadius: 18 }}>
              <b style={{ color: ACCENT, fontSize: '1.2em', textAlign: 'center' }}>{LETTRES[i]}</b><span><TexteDirect t={c} /></span>
            </div>))}
        </div>)}
      {q.type === 'num' && !resultats && <p style={{ fontSize: 'clamp(22px, 3vw, 40px)', color: GRIS, margin: 0 }}>Réponds sur ton téléphone ou ton ordinateur{q.unite ? <> (en <b>{q.unite}</b>)</> : ''}.</p>}
      {q.etat === 'ouverte' && (
        <div aria-live="polite" style={{ marginTop: 'auto' }}>
          <div style={{ fontSize: 'clamp(24px, 3vw, 44px)', fontWeight: 800, marginBottom: 8 }}>{n} / {nbEleves} ont répondu</div>
          <div style={{ height: 22, background: '#e2e8f0', borderRadius: 12, overflow: 'hidden' }}><div style={{ height: '100%', width: `${nbEleves ? Math.min(100, (100 * n) / nbEleves) : 0}%`, background: ACCENT, transition: 'width .4s' }} /></div>
        </div>)}
      {resultats && q.type === 'qcm' && <Histo q={q} comptes={comptes} total={n} marquer={q.etat === 'corrigee'} gros />}
      {resultats && q.type === 'num' && <PointsNum q={q} valeurs={reponses.map(r => r.valeur)} marquer={q.etat === 'corrigee'} gros />}
      {q.etat === 'corrigee' && q.explication && <div style={{ fontSize: 'clamp(20px, 2.4vw, 32px)', background: '#f1f5f9', borderRadius: 16, padding: '14px 20px' }}><TexteDirect t={q.explication} /></div>}
      {resultats && <div style={{ fontSize: 'clamp(18px, 2vw, 26px)', color: GRIS }}>{n} réponse{n > 1 ? 's' : ''}</div>}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 'auto', paddingTop: 8, borderTop: '1px solid #e2e8f0' }}>
        {actions}
        <button type="button" onClick={() => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); } catch { /* plein écran refusé */ } }} style={styleBouton(false, GRIS)}>Plein écran</button>
        <button type="button" onClick={onFermer} style={styleBouton(false, GRIS)}>Quitter la projection (Échap)</button>
      </div>
    </div>);
}

// ── Formulaire d'ajout d'une question ──
function FormQuestion({ onAjouter, occupe }) {
  const [type, setType] = useState('qcm'), [enonce, setEnonce] = useState(''), [choix, setChoix] = useState(['', '', '', '']), [bonne, setBonne] = useState(0), [garder, setGarder] = useState(false);
  const [attendue, setAttendue] = useState(''), [tol, setTol] = useState(String(TOLERANCE_DEFAUT_PCT)), [unite, setUnite] = useState(''), [explication, setExplication] = useState(''), [msg, setMsg] = useState('');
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
    if (await onAjouter(q)) { setEnonce(''); setChoix(['', '', '', '']); setBonne(0); setAttendue(''); setExplication(''); }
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
      <label style={{ display: 'grid', gap: 4, fontWeight: 700, fontSize: 14 }}>Explication affichée avec la correction (facultatif)
        <textarea value={explication} onChange={e => setExplication(e.target.value)} rows={2} maxLength={1200} style={champ} />
      </label>
      {msg && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700 }}>{msg}</div>}
      <div><button type="submit" disabled={occupe} style={styleBouton(true, ACCENT)}>Ajouter à la séance</button></div>
    </form>);
}

// ── Banque de questions : un chapitre du menu = une série de questions courtes, rangées par capacité exigible du programme ──
function BanqueDirect({ onAjouter, dejaPresentes, occupe }) {
  const chapitres = Object.entries(BANQUE_DIRECT);
  const [chap, setChap] = useState(chapitres[0]?.[0] || ''), [choisies, setChoisies] = useState(() => new Set()), [msg, setMsg] = useState('');
  const B = BANQUE_DIRECT[chap];
  if (!B) return null;
  const deja = bq => dejaPresentes.has(bq.enonce);
  const bascule = id => setChoisies(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const ajouter = async liste => {
    setMsg('');
    if (!liste.length) return setMsg('Cochez au moins une question.');
    if (await onAjouter(liste.map(bq => versQuestion(bq)))) { setChoisies(new Set()); setMsg(`${liste.length} question${liste.length > 1 ? 's ajoutées' : ' ajoutée'} à la séance.`); }
  };
  const aAjouter = B.questions.filter(q => choisies.has(q.id) && !deja(q));
  return (
    <details data-banque style={{ ...styleBoite, margin: '12px 0' }}>
      <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: 16 }}><Pic n="book"/>Piocher dans la banque de questions</summary>
      <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
        <p style={{ margin: 0, color: GRIS, fontSize: 13.5, lineHeight: 1.5 }}>Questions courtes, lisibles au tableau, rangées par capacité exigible du programme. Les propositions sont mélangées à l’ajout. Dépliez « Voir le corrigé » pour vérifier avant d’ajouter.</p>
        {chapitres.length > 1 && (
          <label style={{ display: 'grid', gap: 4, fontWeight: 700, fontSize: 14 }}>Chapitre
            <select value={chap} onChange={e => { setChap(e.target.value); setChoisies(new Set()); }} style={champ}>{chapitres.map(([id, c]) => <option key={id} value={id}>{c.niveau} · {c.titre}</option>)}</select>
          </label>)}
        <b style={{ fontSize: 15 }}>{B.niveau} · {B.rubrique} · {B.titre} ({B.questions.length} questions)</b>
        {B.capacites.map(([cle, texte]) => {
          const qs = B.questions.filter(q => q.cap === cle);
          if (!qs.length) return null;
          return (
            <section key={cle} aria-label={texte} style={{ borderTop: `1px solid ${KIT.bord}`, paddingTop: 8 }}>
              <div style={{ fontSize: 13.5, color: '#0b4f94', fontWeight: 800, marginBottom: 6 }}>{texte}</div>
              <div style={{ display: 'grid', gap: 8 }}>
                {qs.map(q => (
                  <div key={q.id} style={{ display: 'grid', gridTemplateColumns: '24px 1fr', gap: 8, alignItems: 'start', opacity: deja(q) ? 0.55 : 1 }}>
                    <input type="checkbox" checked={choisies.has(q.id) && !deja(q)} disabled={deja(q)} onChange={() => bascule(q.id)} aria-label={`Choisir la question ${q.id}`} style={{ width: 20, height: 20, marginTop: 2, accentColor: ACCENT }} />
                    <div>
                      <div style={{ fontSize: 14.5 }}><TexteDirect t={q.enonce} /></div>
                      <div style={{ fontSize: 12.5, color: GRIS, margin: '2px 0' }}>{q.type === 'qcm' ? `QCM · ${q.choix.length} propositions` : `Numérique · ${q.unite}`} · {['', 'facile', 'moyen', 'difficile'][q.niv]}{deja(q) ? ' · déjà dans la séance' : ''}</div>
                      <details>
                        <summary style={{ cursor: 'pointer', fontSize: 13, color: ACCENT, fontWeight: 700 }}>Voir le corrigé</summary>
                        {q.type === 'qcm'
                          ? <ol type="A" style={{ margin: '4px 0', paddingLeft: 22, fontSize: 13.5 }}>{q.choix.map((c, i) => <li key={i} style={{ fontWeight: i === q.bonne ? 800 : 400, color: i === q.bonne ? VERT : 'inherit' }}><TexteDirect t={c} />{i === q.bonne ? ' ✓' : ''}</li>)}</ol>
                          : <p style={{ margin: '4px 0', fontSize: 13.5 }}><b>Réponse attendue :</b> {ecrireNombre(q.attendue)} {q.unite} (tolérance {Math.round(q.tol_rel * 100)} %)</p>}
                        <div style={{ fontSize: 13.5, background: '#f1f5f9', borderRadius: 10, padding: '6px 10px' }}><TexteDirect t={q.explication} /></div>
                      </details>
                    </div>
                  </div>))}
              </div>
            </section>);
        })}
        {msg && <div role="status" style={{ color: msg.includes('ajout') ? VERT : '#b91c1c', fontWeight: 700 }}>{msg}</div>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" disabled={occupe} onClick={() => ajouter(aAjouter)} style={styleBouton(true, ACCENT)}>Ajouter la sélection ({aAjouter.length})</button>
          <button type="button" disabled={occupe} onClick={() => ajouter(B.questions.filter(q => !deja(q)))} style={styleBouton(false, GRIS)}>Tout ajouter ({B.questions.filter(q => !deja(q)).length})</button>
        </div>
      </div>
    </details>);
}

// ── Pilotage d'une question (écran du professeur : identifiants visibles, ne pas projeter) ──
function Pilotage({ q, reponses, eleves }) {
  const parId = new Map(eleves.map(e => [e.user_id, e.identifiant]));
  const repondus = reponses.map(r => ({ ...r, id: parId.get(r.user_id) || '?' })).sort((a, b) => a.id.localeCompare(b.id));
  const ont = new Set(reponses.map(r => r.user_id)), absents = eleves.filter(e => !ont.has(e.user_id));
  const affiche = r => (q.type === 'qcm' ? (LETTRES[r.choix] || '?') : `${ecrireNombre(r.valeur)}${q.unite ? ` ${q.unite}` : ''}`);
  return (
    <section data-pilotage aria-label="Réponses de la classe" style={{ ...styleBoite, margin: '12px 0', border: `2px solid ${ACCENT}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'baseline' }}>
        <b style={{ fontSize: 17 }}>{repondus.length} / {eleves.length} ont répondu</b>
        <small style={{ color: '#b45309', fontWeight: 700 }}>Écran du professeur : ne pas projeter cette page (utilisez « Projeter »)</small>
      </div>
      {q.type === 'qcm' ? <div style={{ margin: '10px 0' }}><Histo q={q} comptes={repartitionQcm(reponses, q.choix.length)} total={repondus.length} marquer /></div>
        : <div style={{ margin: '10px 0' }}><PointsNum q={q} valeurs={reponses.map(r => r.valeur)} marquer /></div>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {repondus.map(r => <span key={r.user_id} style={{ padding: '3px 9px', borderRadius: 10, fontSize: 13.5, fontWeight: 700, background: estJuste(q, r) ? '#dcfce7' : '#fee2e2', color: estJuste(q, r) ? '#14532d' : '#7f1d1d' }}>{r.id} : {affiche(r)} {estJuste(q, r) ? '✓' : '✗'}</span>)}
      </div>
      {absents.length > 0 && <p style={{ margin: '10px 0 0', fontSize: 13.5, color: GRIS }}><b>Pas encore répondu :</b> {absents.map(e => e.identifiant).join(', ')}</p>}
    </section>);
}

export function QuestionsDirectProf({ classe, eleves }) {
  const [seance, setSeance] = useState(undefined), [questions, setQuestions] = useState([]), [focusId, setFocusId] = useState(null), [repBrutes, setReponses] = useState({ qid: null, rows: [] });
  const [erreur, setErreur] = useState(''), [occupe, setOccupe] = useState(false), [projection, setProjection] = useState(false);
  const [titre, setTitre] = useState(() => `Séance du ${new Date().toLocaleDateString('fr-FR')}`);
  const classeId = classe.id;

  const agir = useCallback(async f => { setErreur(''); setOccupe(true); try { return await f(); } catch (e) { setErreur(messageErreur(e)); return false; } finally { setOccupe(false); } }, []);
  useEffect(() => {
    let vivant = true; setSeance(undefined); setQuestions([]); setFocusId(null); setReponses({ qid: null, rows: [] }); setProjection(false); setErreur('');
    (async () => {
      try { const s = await seanceActive(classeId); const qs = s ? await questionsDe(s.id) : []; if (vivant) { setSeance(s); setQuestions(qs); } }
      catch (e) { if (vivant) { setErreur(messageErreur(e)); setSeance(null); } }
    })();
    return () => { vivant = false; };
  }, [classeId]);

  const ouverte = questions.find(q => q.etat === 'ouverte') || null;
  const focus = questions.find(q => q.id === focusId) || ouverte || null;
  const focusIdReel = focus?.id, focusEtat = focus?.etat;
  const reponses = repBrutes.qid === focusIdReel ? repBrutes.rows : [];     // jamais les réponses d'une autre question
  // Les réponses arrivent toutes les 2 s tant que la question est ouverte (une seule lecture si elle est fermée)
  useEffect(() => {
    if (!focusIdReel) return undefined;
    let vivant = true;
    const lire = async () => { if (document.hidden) return; try { const r = await reponsesDe(focusIdReel); if (vivant) setReponses({ qid: focusIdReel, rows: r }); } catch { /* réseau : on réessaie au prochain tour */ } };
    lire();
    const t = focusEtat === 'ouverte' ? setInterval(lire, 2000) : null;
    return () => { vivant = false; if (t) clearInterval(t); };
  }, [focusIdReel, focusEtat]);

  const remplacer = row => setQuestions(qs => qs.map(q => (q.id === row.id ? row : q)));
  const lancer = () => agir(async () => { const s = await creerSeance(classeId, titre.trim() || 'Séance'); setSeance(s); setQuestions([]); });
  const terminer = () => { if (!window.confirm('Terminer la séance ? Les élèves ne verront plus de question.')) return; agir(async () => { await terminerSeance(seance.id); setSeance(null); setQuestions([]); setFocusId(null); setProjection(false); }); };
  const ajouter = q => agir(async () => { const row = await ajouterQuestion(seance.id, { ...q, ordre: Math.max(0, ...questions.map(x => x.ordre)) + 1 }); setQuestions(qs => [...qs, row]); return true; });
  const ajouterBanque = liste => agir(async () => {
    let ordre = Math.max(0, ...questions.map(x => x.ordre)); const rows = [];
    for (const q of liste) { ordre += 1; rows.push(await ajouterQuestion(seance.id, { ...q, ordre })); }
    setQuestions(qs => [...qs, ...rows]); return true;
  });
  const changer = (q, etat) => agir(async () => {
    if (etat === 'ouverte' && ouverte && ouverte.id !== q.id) remplacer(await majQuestion(ouverte.id, { etat: 'fermee' }));
    remplacer(await majQuestion(q.id, { etat })); setFocusId(q.id); return true;
  });
  const supprimer = q => { if (!window.confirm('Supprimer cette question ?')) return; agir(async () => { await supprimerQuestion(q.id); setQuestions(qs => qs.filter(x => x.id !== q.id)); }); };

  if (seance === undefined) return <p style={{ color: GRIS }}>Chargement…</p>;
  if (!seance) {
    return (
      <div data-direct style={{ ...styleBoite, display: 'grid', gap: 10, maxWidth: 640 }}>
        <b style={{ fontSize: 17 }}>Poser des questions en direct à « {classe.nom} »</b>
        <p style={{ margin: 0, color: GRIS, lineHeight: 1.5, fontSize: 14.5 }}>Vous préparez des questions (QCM ou réponse numérique), puis vous les ouvrez une par une : la question apparaît sur le téléphone ou l’ordinateur des élèves connectés, et vous voyez les réponses arriver. Seuls les élèves connectés à leur compte peuvent répondre.</p>
        <label style={{ display: 'grid', gap: 4, fontWeight: 700, fontSize: 14 }}>Nom de la séance<input value={titre} onChange={e => setTitre(e.target.value)} maxLength={80} style={champ} /></label>
        {erreur && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700 }}>{erreur}</div>}
        <div><button type="button" onClick={lancer} disabled={occupe || !!erreur} style={styleBouton(true, ACCENT)}>Lancer une séance</button></div>
      </div>);
  }
  const actionsProjection = focus && (
    <>
      {focus.etat === 'ouverte' && <button type="button" onClick={() => changer(focus, 'fermee')} disabled={occupe} style={styleBouton(true, '#c2410c')}>Fermer les réponses</button>}
      {focus.etat === 'fermee' && <button type="button" onClick={() => changer(focus, 'corrigee')} disabled={occupe} style={styleBouton(true, VERT)}>Afficher la correction</button>}
      {focus.etat === 'fermee' && <button type="button" onClick={() => changer(focus, 'ouverte')} disabled={occupe} style={styleBouton(false, GRIS)}>Rouvrir</button>}
    </>);
  return (
    <div data-direct>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <b style={{ fontSize: 17 }}><Pic n="pin"/>{seance.titre}</b>
        <button type="button" onClick={terminer} disabled={occupe} style={styleBouton(false, '#b91c1c')}>Terminer la séance</button>
      </div>
      <p style={{ margin: '6px 0 0', color: GRIS, fontSize: 13.5 }}>Les élèves de « {classe.nom} » connectés voient la question dès que vous l’ouvrez. Une question corrigée ne peut plus changer.</p>
      {erreur && <div role="alert" style={{ color: '#b91c1c', fontWeight: 700, margin: '8px 0' }}>{erreur}</div>}

      <ol style={{ listStyle: 'none', padding: 0, margin: '12px 0', display: 'grid', gap: 8 }}>
        {questions.map((q, i) => {
          const [lib, fg, bg] = ETATS[q.etat];
          return (
            <li key={q.id} style={{ ...styleBoite, padding: '10px 14px', border: focus?.id === q.id ? `2px solid ${ACCENT}` : `1px solid ${KIT.bord}` }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <b>{i + 1}.</b>
                <div style={{ flex: '1 1 260px', minWidth: 0 }}><TexteDirect t={q.enonce} /><div style={{ fontSize: 13, color: GRIS, marginTop: 2 }}>{q.type === 'qcm' ? `QCM · ${q.choix.length} propositions` : `Numérique · attendue ${ecrireNombre(q.attendue)}${q.unite ? ` ${q.unite}` : ''} ± ${ecrireNombre(q.tol_rel * 100)} %`}</div></div>
                <span style={{ padding: '2px 10px', borderRadius: 10, fontWeight: 800, fontSize: 13, color: fg, background: bg }}>{lib}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                {q.etat === 'prete' && <button type="button" onClick={() => changer(q, 'ouverte')} disabled={occupe} style={stylePetitBouton(true, VERT)}>Ouvrir aux élèves</button>}
                {q.etat === 'ouverte' && <button type="button" onClick={() => changer(q, 'fermee')} disabled={occupe} style={stylePetitBouton(true, '#c2410c')}>Fermer les réponses</button>}
                {q.etat === 'fermee' && <button type="button" onClick={() => changer(q, 'corrigee')} disabled={occupe} style={stylePetitBouton(true, VERT)}>Afficher la correction</button>}
                {q.etat === 'fermee' && <button type="button" onClick={() => changer(q, 'ouverte')} disabled={occupe} style={stylePetitBouton(false, GRIS)}>Rouvrir</button>}
                {q.etat !== 'prete' && <button type="button" onClick={() => { setFocusId(q.id); setProjection(true); }} style={stylePetitBouton(true, ACCENT)}><Pic n="eye"/>Projeter</button>}
                {q.etat !== 'prete' && focus?.id !== q.id && <button type="button" onClick={() => setFocusId(q.id)} style={stylePetitBouton(false, GRIS)}>Voir les réponses</button>}
                {q.etat === 'prete' && <button type="button" onClick={() => supprimer(q)} disabled={occupe} style={stylePetitBouton(false, '#b91c1c')}>Supprimer</button>}
              </div>
              {focus?.id === q.id && q.etat !== 'prete' && <Pilotage q={q} reponses={reponses} eleves={eleves} />}
            </li>);
        })}
      </ol>
      {!questions.length && <p style={{ color: GRIS }}>Aucune question pour l’instant : ajoutez-en une ci-dessous.</p>}
      <BanqueDirect onAjouter={ajouterBanque} dejaPresentes={new Set(questions.map(x => x.enonce))} occupe={occupe} />
      <FormQuestion onAjouter={ajouter} occupe={occupe} />
      {projection && focus && focus.etat !== 'prete' && <Projection q={focus} reponses={reponses} nbEleves={eleves.length} onFermer={() => setProjection(false)} actions={actionsProjection} />}
    </div>);
}
