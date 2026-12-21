// ====================================================
// Sim 465 « Apprendre Arduino (3) » : éléments dessinés — éditeur de code (lignes touchables, nombres modifiables),
// carte simplifiée qui réagit au programme, moniteur série, barre de lecture, console du logiciel.
// Modèle : arduinoProgrammeModele.js. Interface inspirée du logiciel Arduino, sans copie de son dessin ni de son logo.
// ====================================================
import { KIT, styleBouton, stylePetitBouton } from '../commun';
import * as P from './arduinoProgrammeModele';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const NB = '\u00a0';
const fmtS = ms => `${String(Math.round(ms) / 1000).replace('.', ',')}${NB}s`;

// ---------- couleurs du code (palette du site) ----------
const C = { com: '#64748b', chaine: '#0f766e', mot: '#7c3aed', fn: '#0369a1', api: '#c2410c', cst: '#1d4ed8', nb: '#be123c', txt: '#0f172a' };
const API = new Set(['pinMode', 'digitalWrite', 'delay', 'analogRead', 'Serial', 'begin', 'print', 'println', 'available', 'read', 'parseInt']);
const MOTS = new Set(['void', 'if', 'else', 'int', 'char']);
const CST = new Set(['OUTPUT', 'INPUT', 'INPUT_PULLUP', 'HIGH', 'LOW', 'A0', 'LED_BUILTIN']);
function colorer(s, cle) {
  const out = []; let i = 0, k = 0;
  const pousse = (t, c, it) => out.push(<span key={`${cle}-${k++}`} style={{ color: c, fontStyle: it ? 'italic' : undefined }}>{t}</span>);
  while (i < s.length) {
    if (s.startsWith('//', i)) { pousse(s.slice(i), C.com, true); break; }
    const ch = s[i];
    if (ch === '"') { const j = s.indexOf('"', i + 1); const f = j < 0 ? s.length : j + 1; pousse(s.slice(i, f), C.chaine); i = f; continue; }
    const m = s.slice(i).match(/^[A-Za-z_]\w*/);
    if (m) { const w = m[0]; pousse(w, MOTS.has(w) ? C.mot : (w === 'setup' || w === 'loop') ? C.fn : API.has(w) ? C.api : CST.has(w) ? C.cst : C.txt); i += w.length; continue; }
    const n = s.slice(i).match(/^\d+/);
    if (n) { pousse(n[0], C.nb); i += n[0].length; continue; }
    pousse(ch, C.txt); i++;
  }
  return out;
}

// ---------- éditeur ----------
// lignes : tableau de { cle, segs } (générateur) ou de chaînes ; champs : { broche: [8, 7, 13], d1: […] } nombres modifiables
// courante : index surligné (ligne exécutée) ; signalee : ligne du message d'erreur ; choisie : ligne touchée (défi) ;
// verdicts : { index: 'ok' | 'ko' } ; commentables : { cle: true } (bouton « // » devant la ligne) ; onCommenter(cle)
export function Editeur({ lignes, courante = null, signalee = null, choisie = null, verdicts = {}, surLigne = null, champs = {}, onChamp, commentables = {}, onCommenter, titre = P.FICHIER, vues = null, pulse = null, etroit }) {
  const fs = etroit ? 13 : 14.5;
  return (
    <div role="group" aria-label={`Programme ${titre}`} style={{ borderRadius: 12, border: '2px solid #334155', background: 'white', overflow: 'hidden' }}>
      <div style={{ background: '#1e293b', color: '#e2e8f0', padding: '6px 10px', fontWeight: 700, fontSize: 14, display: 'flex', gap: 8, alignItems: 'center' }}>
        <span aria-hidden="true" style={{ display: 'inline-flex', gap: 4 }}>{['#f87171', '#fbbf24', '#4ade80'].map(c => <span key={c} style={{ width: 9, height: 9, borderRadius: 9, background: c, display: 'inline-block' }}/>)}</span>
        <span style={{ overflowWrap: 'anywhere' }}>{titre}</span>
      </div>
      <div style={{ fontFamily: MONO, fontSize: fs, lineHeight: 1.35, padding: '4px 0' }}>
        {lignes.map((l, i) => {
          const txt = P.texteLigne(l), segs = typeof l === 'string' ? [l] : l.segs, cle = typeof l === 'string' ? null : l.cle;
          const cour = courante === i, sig = signalee === i, ch = choisie === i, v = verdicts[i], vu = vues && vues[i];
          const fond = v === 'ok' ? '#dcfce7' : v === 'ko' ? '#fee2e2' : cour ? '#fef3c7' : ch ? '#e0f2fe' : sig ? '#fff1f2' : 'transparent';
          const bord = v === 'ok' ? '#16a34a' : v === 'ko' ? '#dc2626' : cour ? '#f59e0b' : ch ? '#0284c7' : sig ? '#f87171' : 'transparent';
          const touch = !!surLigne;
          const contenu = segs.map((s, j) => {
            if (typeof s === 'string') return <span key={j}>{colorer(s, `${i}-${j}`)}</span>;
            const opts = champs[s.champ];
            if (!opts || !onChamp) return <span key={j} style={{ color: C.nb }}>{s.v}</span>;
            const mots = typeof opts[0] === 'string';   // liste de mots (défi de Noël) ou de nombres
            return <select key={j} value={s.v} aria-label={mots ? `Mot à choisir, ligne ${i + 1}` : `Valeur ${s.champ === 'broche' || /^p\d/.test(s.champ) ? 'du numéro de broche' : s.champ === 'baud' ? 'de la vitesse' : 'du delay'}, ligne ${i + 1}`}
              onClick={e => e.stopPropagation()} onChange={e => onChamp(s.champ, mots ? e.target.value : Number(e.target.value))}
              className={pulse === s.champ ? 'ac-pulse' : undefined}
              style={{ fontFamily: MONO, fontSize: fs, color: mots ? C.cst : C.nb, fontWeight: 700, background: '#fff7ed', border: '2px dashed #f97316', borderRadius: 6, padding: '1px 2px', minHeight: 32, margin: '1px 0', width: 'auto', maxWidth: mots ? '15ch' : '9ch', display: 'inline-block', verticalAlign: 'middle' }}>
              {opts.map(o => <option key={o} value={o}>{o}</option>)}</select>;
          });
          return (
            <div key={i} data-ligne={i}
              role={touch ? 'button' : undefined} tabIndex={touch ? 0 : undefined}
              aria-label={touch ? `Ligne ${i + 1} : ${txt.trim() || 'ligne vide'}` : undefined}
              onClick={touch ? () => surLigne(i) : undefined}
              onKeyDown={touch ? e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); surLigne(i); } } : undefined}
              style={{ display: 'grid', gridTemplateColumns: '34px minmax(0, 1fr) auto', alignItems: 'center', minHeight: touch ? 32 : 26, background: fond,
                boxShadow: bord !== 'transparent' ? `inset 3px 0 0 ${bord}` : undefined, cursor: touch ? 'pointer' : 'default', transition: 'background 120ms' }}>
              <span aria-hidden="true" style={{ textAlign: 'right', paddingRight: 8, color: cour ? '#b45309' : sig ? '#dc2626' : '#94a3b8', fontWeight: cour || sig ? 800 : 400, fontSize: fs - 1.5 }}>
                {cour ? '▶' : sig ? '✗' : i + 1}</span>
              <span style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', color: C.txt, textDecoration: sig ? 'underline wavy #dc2626' : undefined, textUnderlineOffset: 3 }}>
                {txt === '' ? ' ' : contenu}{vu ? <span aria-hidden="true" style={{ color: '#16a34a', fontFamily: 'system-ui', fontSize: 13, marginLeft: 6 }}>✓</span> : null}</span>
              <span style={{ paddingRight: 6 }}>
                {cle && commentables[cle] && onCommenter && <button onClick={e => { e.stopPropagation(); onCommenter(cle); }}
                  aria-label={`${/^\s*\/\//.test(txt) ? 'Retirer le commentaire' : 'Mettre en commentaire'} la ligne ${i + 1}`}
                  className={pulse === `//${cle}` ? 'ac-pulse' : undefined}
                  style={{ ...stylePetitBouton(/^\s*\/\//.test(txt), '#64748b'), minHeight: 32, minWidth: 40, padding: '2px 8px', fontFamily: MONO, fontWeight: 800 }}>//</button>}
              </span>
            </div>);
        })}
      </div>
    </div>);
}

// ---------- carte simplifiée qui réagit au programme ----------
// pins : { D8: 'haut' | 'bas' | 'pullup' | 'libre', D7, D13 } ; eclat : luminosité de la LED (0 à 1) ; tx : la LED TX clignote ; rx
const XP = { D13: 84, D12: 106, D11: 128, D10: 150, D9: 172, D8: 194, D7: 224 };
export function CarteMini({ pins, eclat, tx = false, rx = false, etroit }) {
  const badge = b => {
    const e = pins[b];
    if (!e || e === 'libre') return null;
    const txt = e === 'haut' ? `5${NB}V` : e === 'bas' ? `0${NB}V` : e === 'vite' ? 'bascule' : 'faible';
    const f = e === 'haut' ? '#f97316' : e === 'bas' ? '#475569' : e === 'vite' ? '#b45309' : '#a16207';
    const w = e === 'vite' ? 72 : 50;
    return <g key={`b${b}`}><rect x={XP[b] - w / 2} y={84} width={w} height={22} rx={11} fill={f}/><text x={XP[b]} y={100} textAnchor="middle" fontSize={15} fontWeight={800} fill="white">{txt}</text></g>;
  };
  const L = pins.D13 === 'haut', on = true, e = Math.max(0, Math.min(1, eclat || 0));
  const bandes = ['#dc2626', '#dc2626', '#7c2d12', '#ca8a04'];
  return (
    <svg className="sans-zoom" viewBox="0 -4 460 232" width="100%" role="img" style={{ display: 'block', margin: '0 auto', maxWidth: etroit ? 500 : 520 }}
      aria-label={`Carte Arduino Uno. Broche 8 : ${({ haut: '5 V', bas: '0 V', vite: 'bascule très vite entre 5 V et 0 V', pullup: 'résistance de tirage seulement', libre: 'non commandée' })[pins.D8 || 'libre']}. LED du montage ${e > 0.7 ? 'allumée' : e > 0.03 ? 'faiblement allumée' : 'éteinte'}. ${pins.D7 === 'haut' ? 'Broche 7 à 5 V, rien n’y est branché. ' : ''}${L ? 'LED L de la carte allumée.' : ''}`}>
      <defs>
        <linearGradient id="acm-pcb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b8f9a"/><stop offset="1" stopColor="#06707a"/></linearGradient>
        <linearGradient id="acm-met" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1f5f9"/><stop offset="1" stopColor="#94a3b8"/></linearGradient>
        <linearGradient id="acm-res" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f5e1b8"/><stop offset="1" stopColor="#d9b77c"/></linearGradient>
        <radialGradient id="acm-halo"><stop offset="0" stopColor="#fecaca"/><stop offset="0.45" stopColor="#f87171" stopOpacity="0.55"/><stop offset="1" stopColor="#ef4444" stopOpacity="0"/></radialGradient>
      </defs>
      <rect x={0} y={-4} width={460} height={232} rx={12} fill="#f8fafc"/>
      {/* fil jaune de la broche 8 vers la résistance, la LED, puis GND */}
      <path d="M 194 42 L 194 12 L 286 12" fill="none" stroke="#0f172a" strokeWidth={6} strokeLinecap="round" opacity={0.25}/>
      <path d="M 194 42 L 194 12 L 286 12" fill="none" stroke="#eab308" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"/>
      <line x1={286} x2={300} y1={12} y2={12} stroke="#94a3b8" strokeWidth={2.4}/>
      <rect x={300} y={4} width={46} height={16} rx={7} fill="url(#acm-res)" stroke="#a16207" strokeWidth={1}/>
      {bandes.map((c, k) => <rect key={k} x={308 + k * 8} y={4} width={4} height={16} fill={c}/>)}
      <line x1={346} x2={372} y1={12} y2={12} stroke="#94a3b8" strokeWidth={2.4}/>
      <text x={323} y={42} textAnchor="middle" fontSize={16} fontWeight={700} fill="#334155">220{NB}Ω</text>
      {e > 0.03 && <circle cx={390} cy={12} r={30} fill="url(#acm-halo)" opacity={e}/>}
      <circle cx={390} cy={12} r={14} fill={e > 0.03 ? '#ef4444' : '#991b1b'} stroke="#7f1d1d" strokeWidth={1.4} opacity={e > 0.03 ? 0.55 + 0.45 * e : 0.9}/>
      <ellipse cx={386} cy={7} rx={4} ry={3} fill="white" opacity={e > 0.03 ? 0.85 : 0.3}/>
      <text x={390} y={50} textAnchor="middle" fontSize={16} fontWeight={700} fill="#334155">LED</text>
      <path d="M 404 12 L 436 12 L 436 52" fill="none" stroke="#1f2937" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"/>
      <line x1={424} x2={448} y1={54} y2={54} stroke="#1f2937" strokeWidth={3}/><line x1={428} x2={444} y1={60} y2={60} stroke="#1f2937" strokeWidth={3}/><line x1={432} x2={440} y1={66} y2={66} stroke="#1f2937" strokeWidth={3}/>
      <text x={436} y={88} textAnchor="middle" fontSize={15} fontWeight={700} fill="#334155">GND</text>
      {/* carte */}
      <rect x={14} y={40} width={250} height={160} rx={12} fill="#0f172a" opacity={0.15}/>
      <rect x={10} y={36} width={250} height={160} rx={12} fill="url(#acm-pcb)" stroke="#04545c" strokeWidth={1.5}/>
      <rect x={-2} y={112} width={36} height={40} rx={4} fill="url(#acm-met)" stroke="#64748b"/><rect x={4} y={120} width={18} height={24} rx={2} fill="#334155"/>
      <rect x={66} y={42} width={180} height={18} rx={2} fill="#1f2937"/>
      {Object.entries(XP).map(([b, x]) => (
        <g key={b}><rect x={x - 6} y={45} width={12} height={12} rx={1.5} fill="#111827"/><rect x={x - 2.6} y={48.4} width={5.2} height={5.2} fill={b === 'D8' || b === 'D7' || b === 'D13' ? '#d4a017' : '#6b7280'}/>
          <text x={x} y={78} textAnchor="middle" fontSize={b === 'D8' || b === 'D7' || b === 'D13' ? 16 : 12.5} fontWeight={800} fill={b === 'D8' || b === 'D7' || b === 'D13' ? 'white' : '#a5d8dc'}>{b.slice(1)}</text></g>))}
      {['D13', 'D8', 'D7'].map(badge)}
      {/* LED de la carte */}
      {[['L', 60, L ? '#f59e0b' : '#7c5a1e'], ['TX', 92, tx ? '#fbbf24' : '#6b5a1e'], ['RX', 124, rx ? '#fbbf24' : '#6b5a1e']].map(([n, x, f]) => (
        <g key={n}><rect x={x - 8} y={118} width={16} height={9} rx={2} fill={f}/><text x={x} y={146} textAnchor="middle" fontSize={15} fontWeight={700} fill="white">{n}</text></g>))}
      {L && <circle cx={60} cy={122} r={12} fill="#fde68a" opacity={0.55}/>}
      <rect x={226} y={114} width={16} height={9} rx={2} fill={on ? '#4ade80' : '#14532d'}/><text x={234} y={144} textAnchor="middle" fontSize={15} fontWeight={700} fill="white">ON</text>
      <rect x={146} y={112} width={64} height={30} rx={3} fill="#111827"/>
      <text x={178} y={132} textAnchor="middle" fontSize={14} fontWeight={700} fill="#94a3b8">puce</text>
      {/* connecteur du bas : A0 */}
      <rect x={150} y={176} width={100} height={16} rx={2} fill="#1f2937"/>
      {[0, 1, 2, 3, 4, 5].map(k => <rect key={k} x={156 + k * 16} y={179} width={10} height={10} rx={1.5} fill={k === 0 ? '#d4a017' : '#6b7280'}/>)}
      <text x={161} y={170} textAnchor="middle" fontSize={16} fontWeight={800} fill="white">A0</text>
      <text x={40} y={186} textAnchor="start" fontSize={16} fontWeight={800} fill="white">Uno</text>
      {/* capteur (pont diviseur) relié à A0 */}
      <path d="M 161 192 L 161 214 L 300 214 L 300 196" fill="none" stroke="#16a34a" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"/>
      <rect x={282} y={110} width={170} height={86} rx={10} fill="white" stroke="#94a3b8" strokeWidth={1.5}/>
      <text x={367} y={134} textAnchor="middle" fontSize={16} fontWeight={800} fill="#334155">capteur sur A0</text>
      <ellipse cx={318} cy={160} rx={13} ry={10} fill="#1d4ed8" stroke="#1e3a8a"/><text x={318} y={188} textAnchor="middle" fontSize={15} fontWeight={700} fill="#1e3a8a">CTN</text>
      <rect x={364} y={152} width={46} height={16} rx={7} fill="url(#acm-res)" stroke="#a16207"/>
      <text x={387} y={188} textAnchor="middle" fontSize={15} fontWeight={700} fill="#334155">10{NB}kΩ</text>
    </svg>);
}

// ---------- moniteur série ----------
// saisie (facultative, sim 466) : { valeur, onValeur, fin, onFin, onEnvoyer, fins: [[cle, nom]…], pulse } ajoute un champ, un menu de fin de ligne et le bouton Envoyer
export function Moniteur({ texte, baud = P.BAUD_MONITEUR, info = null, nLignes = 6, etroit, saisie = null }) {
  const lignes = P.dernieresLignes(texte || '', nLignes);
  return (
    <div role="group" aria-label="Moniteur série" style={{ borderRadius: 12, border: '2px solid #334155', background: '#0f172a', overflow: 'hidden' }}>
      <div style={{ background: '#1e293b', color: '#cbd5e1', padding: '5px 10px', fontSize: 13, fontWeight: 700 }}>Moniteur série · {baud}{NB}bauds</div>
      <div aria-live="off" style={{ padding: '6px 10px', minHeight: etroit ? 92 : 120, fontFamily: MONO, fontSize: 14, color: '#a7f3d0', lineHeight: 1.45 }}>
        {info ? <div style={{ color: '#cbd5e1', fontStyle: 'italic', fontFamily: 'system-ui, sans-serif' }}>{info}</div>
          : lignes.length === 0 ? <div style={{ color: '#64748b', fontFamily: 'system-ui, sans-serif' }}>Rien n’est encore arrivé.</div>
            : lignes.map((l, i) => <div key={i} style={{ opacity: 0.45 + 0.55 * (i + 1) / lignes.length, overflowWrap: 'anywhere' }}>{l || NB}</div>)}
      </div>
      {saisie && <form onSubmit={e => { e.preventDefault(); saisie.onEnvoyer(); }} style={{ background: '#1e293b', padding: 8, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <input type="text" value={saisie.valeur} onChange={e => saisie.onValeur(e.target.value)} aria-label="Texte à envoyer à la carte" placeholder="Texte à envoyer" maxLength={12} autoComplete="off" autoCapitalize="off" spellCheck={false}
          className={saisie.pulse ? 'ac-pulse' : undefined}
          style={{ flex: '1 1 90px', minWidth: 0, minHeight: 44, fontSize: 16, fontFamily: MONO, padding: '4px 8px', borderRadius: 8, border: '2px solid #64748b', background: 'white', color: '#0f172a' }}/>
        {saisie.fins && <select value={saisie.fin} onChange={e => saisie.onFin(e.target.value)} aria-label="Fin de ligne ajoutée à ce qui est envoyé"
          style={{ flex: '1 1 150px', width: 'auto', minWidth: 0, maxWidth: '100%', minHeight: 44, fontSize: 15, padding: '4px 6px', borderRadius: 8, border: '2px solid #64748b', background: 'white', color: '#0f172a' }}>
          {saisie.fins.map(([k, nom]) => <option key={k} value={k}>{nom}</option>)}</select>}
        <button type="submit" style={{ minHeight: 44, minWidth: 80, padding: '4px 14px', borderRadius: 8, border: '2px solid #f97316', background: '#f97316', color: 'white', fontWeight: 800, fontSize: 15, cursor: 'pointer' }}>Envoyer</button>
      </form>}
    </div>);
}

// ---------- console du logiciel (compilation, téléversement) ----------
// lignes : [{ t, k: 'ok' | 'err' | 'prog' | 'info' | 'note' }]
export function Console({ lignes, enClair = null }) {
  const couleur = { ok: '#86efac', err: '#fbbf24', prog: '#cbd5e1', info: '#cbd5e1', note: '#fcd34d' };
  return (
    <div style={{ borderRadius: 10, overflow: 'hidden', border: '2px solid #334155' }}>
      <div aria-live="polite" style={{ background: '#0f172a', padding: '8px 10px', minHeight: 56, fontFamily: MONO, fontSize: 13, lineHeight: 1.45 }}>
        {lignes.length === 0 && <div style={{ color: '#64748b', fontFamily: 'system-ui, sans-serif' }}>Console : les messages du logiciel apparaîtront ici.</div>}
        {lignes.map((l, i) => <div key={i} style={{ color: couleur[l.k], overflowWrap: 'anywhere', fontFamily: l.k === 'info' ? 'system-ui, sans-serif' : undefined, fontStyle: l.k === 'info' ? 'italic' : undefined }}>{l.t}</div>)}
      </div>
      {enClair && <div style={{ background: '#fffbeb', borderTop: '2px solid #f59e0b', padding: '8px 10px', fontSize: 14, lineHeight: 1.55, color: KIT.txt }}>{enClair}</div>}
    </div>);
}

// ---------- barre de lecture ----------
// mode : 'ligne' | 'reel' ; joue ; vit : 'lent' | 'moyen' | 'rapide'
export function BarreLecture({ mode, setMode, joue, onJoue, onPas, onReset, vit, setVit, tCarte, attente, avecReel = true, avecAuto = true, pulse = null }) {
  const sel = { minHeight: 40, fontSize: 14, width: 'auto', display: 'inline-block', marginTop: 0 };
  return (
    <div style={{ display: 'grid', gap: 6 }}>
      {avecReel && <div role="group" aria-label="Façon d’exécuter le programme" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button onClick={() => setMode('ligne')} aria-pressed={mode === 'ligne'} style={{ ...stylePetitBouton(mode === 'ligne', '#b45309'), minHeight: 40 }}>Ligne à ligne (ralenti)</button>
        <button onClick={() => setMode('reel')} aria-pressed={mode === 'reel'} className={pulse === 'reel' ? 'ac-pulse' : undefined} style={{ ...stylePetitBouton(mode === 'reel', '#0f766e'), minHeight: 40 }}>En temps réel</button>
      </div>}
      {mode === 'ligne' && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={onPas} disabled={joue} className={pulse === 'pas' ? 'ac-pulse' : undefined} style={{ ...styleBouton(true, '#b45309'), minHeight: 44 }}>Pas suivant ▸</button>
        {avecAuto && <button onClick={onJoue} aria-pressed={joue} style={{ ...styleBouton(false, '#334155'), minHeight: 44 }}>{joue ? '⏸ Pause' : '▶ Lecture'}</button>}
        {avecAuto && <label style={{ fontSize: 13, fontWeight: 700, color: KIT.txt2, display: 'inline-flex', gap: 4, alignItems: 'center' }}>Vitesse
          <select value={vit} onChange={e => setVit(e.target.value)} style={sel}><option value="lent">lente</option><option value="moyen">moyenne</option><option value="rapide">rapide</option></select></label>}
        <button onClick={onReset} style={{ ...stylePetitBouton(false, '#334155'), minHeight: 40 }}>↺ Redémarrer la carte</button>
      </div>}
      {mode === 'reel' && <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={onReset} style={{ ...stylePetitBouton(false, '#334155'), minHeight: 40 }}>↺ Redémarrer la carte</button></div>}
      <div style={{ fontSize: 13.5, color: KIT.txt2, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <span>Horloge de la carte : <strong style={{ color: KIT.txt }}>{fmtS(tCarte)}</strong></span>
        {attente && <span style={{ color: '#b45309', fontWeight: 700 }}>⏳ {attente}</span>}
      </div>
    </div>);
}
