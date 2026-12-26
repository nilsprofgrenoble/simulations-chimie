import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { KIT, styleBouton, stylePetitBouton } from './commun';
import { FigureDirect } from './simulations/DirectFigures';
import { contour, situer, bilanDoigt, lisibles, pointsExemple } from './doigtModele';

// ====================================================
//  « MONTRE DU DOIGT » (supabase/88) : l'élève touche un endroit du schéma ; le professeur projette les points de la classe,
//  SANS AUCUN NOM (carte de chaleur), puis la bonne zone. Lancement et envoi : PariDirect.jsx. Questions : doigtListe.js.
//  Un point est une fraction [x, y] de la largeur et de la hauteur du schéma : il tombe au même endroit sur tous les écrans.
// ====================================================
const VERT = '#15803d', BLEU = '#0b4f94', OR = '#c2410c', MIN = 3, MARGE_FIGURE = 9;        // FigureDirect : 8 de marge + 1 de bordure
const phrase = t => `${t[0].toUpperCase()}${t.slice(1)}.`;
const eleves = n => `${n} élève${n > 1 ? 's' : ''}`;

// Dimensions (viewBox) du schéma affiché dans le bloc qui porte la référence
function useDimensions() {
  const [dim, setDim] = useState(null);
  const ref = useCallback(n => {
    const v = n?.querySelector('[data-figure-direct] svg')?.getAttribute('viewBox')?.split(' ').map(Number);
    if (v?.length === 4) setDim([v[2], v[3]]);
  }, []);
  return [dim, ref];
}

// Schéma + calque de même viewBox. onPoint : le schéma devient touchable (doigt, souris, flèches du clavier).
export function SchemaDoigt({ q, moi, points = [], zones = false, onPoint, largeurMax = 1600, hauteurMax }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [dim, cadre] = useDimensions();
  const [W, H] = dim || [440, 240];
  const toucher = ev => {
    const m = ev.currentTarget.getScreenCTM(); if (!m) return;
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()), x = p.x / W, y = p.y / H;
    if (x >= 0 && x <= 1 && y >= 0 && y <= 1) onPoint([x, y]);
  };
  const clavier = ev => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (!d) return;
    ev.preventDefault(); const [x, y] = moi || [0.5, 0.5], borne = v => Math.min(1, Math.max(0, v));
    onPoint([borne(x + d[0] * 8 / W), borne(y + d[1] * 8 / H)]);
  };
  const actif = !!onPoint;
  return (
    <div ref={cadre} data-schema-doigt style={{ position: 'relative', width: '100%', maxWidth: largeurMax, margin: '0 auto' }}>
      <FigureDirect cle={q.figure} largeurMax={largeurMax} hauteurMax={hauteurMax}/>
      {dim && <svg viewBox={`0 0 ${W} ${H}`} className="sans-zoom" role={actif ? 'application' : 'img'} tabIndex={actif ? 0 : undefined}
        aria-label={actif ? `Schéma à toucher. Au clavier, déplacez le repère avec les flèches.${moi ? ' Repère posé.' : ''}` : `${points.length ? `${eleves(points.length)} ont touché le schéma. ` : ''}${zones ? 'La bonne zone est entourée en vert.' : ''}`}
        onClick={actif ? toucher : undefined} onKeyDown={actif ? clavier : undefined}
        style={{ position: 'absolute', inset: MARGE_FIGURE, width: `calc(100% - ${2 * MARGE_FIGURE}px)`, height: `calc(100% - ${2 * MARGE_FIGURE}px)`, cursor: actif ? 'crosshair' : 'default', touchAction: 'manipulation' }}>
        <defs><radialGradient id={`${id}c`}><stop offset="0" stopColor="#ea580c" stopOpacity=".34"/><stop offset="1" stopColor="#f59e0b" stopOpacity="0"/></radialGradient></defs>
        {points.map(([x, y], i) => <circle key={`c${i}`} cx={x * W} cy={y * H} r="30" fill={`url(#${id}c)`}/>)}
        {points.map(([x, y], i) => <circle key={`p${i}`} cx={x * W} cy={y * H} r="4" fill={OR} stroke="#fff" strokeWidth="1.2"/>)}
        {zones && q.ok.map((z, i) => <polygon key={i} data-bonne-zone points={contour(z).map(c => c.join()).join(' ')} fill="#22c55e" fillOpacity=".14" stroke={VERT} strokeWidth="4" strokeLinejoin="round"/>)}
        {moi && <g data-mon-point pointerEvents="none"><circle cx={moi[0] * W} cy={moi[1] * H} r="13" fill="none" stroke="#fff" strokeWidth="7"/><circle cx={moi[0] * W} cy={moi[1] * H} r="13" fill={BLEU} fillOpacity=".12" stroke={BLEU} strokeWidth="3.5"/><circle cx={moi[0] * W} cy={moi[1] * H} r="2.6" fill={BLEU}/></g>}
      </svg>}
    </div>);
}

// ---------- professeur : écran à projeter ----------
// lire() → { recus, traces, etat } ; exemple : élèves fictifs, rien n'est lu ni envoyé
export function DoigtClasse({ q, lire, reveler, exemple = false, onFermer }) {
  const [recu, setRecu] = useState(null), [erreur, setErreur] = useState(null);
  const [points, setPoints] = useState(false), [zone, setZone] = useState(false);
  const [dim, boite] = useDimensions(), fermerRef = useRef(null);

  useEffect(() => {
    if (exemple) return undefined;
    let vivant = true, occupe = false;
    const tour = async () => {
      if (occupe || document.visibilityState === 'hidden') return;
      occupe = true;
      try { const r = await lire(); if (vivant) { setRecu(r); setErreur(null); if (r.etat === 'revele') { setPoints(true); setZone(true); } } }
      catch (e) { if (vivant) setErreur(e?.message || 'Connexion interrompue.'); }
      occupe = false;
    };
    tour(); const t = setInterval(tour, 2000);
    return () => { vivant = false; clearInterval(t); };
  }, [exemple, lire]);

  useEffect(() => {
    const f = e => { if (e.key === 'Escape') onFermer(); };
    const avant = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', f); fermerRef.current?.focus();
    return () => { window.removeEventListener('keydown', f); document.documentElement.style.overflow = avant; };
  }, [onFermer]);

  const fictifs = useMemo(() => (exemple && dim ? pointsExemple(q, ...dim) : []), [exemple, dim, q]);
  const tous = exemple ? fictifs : lisibles(recu?.traces), n = exemple ? fictifs.length : recu?.recus ?? 0;
  const bilan = zone && dim && tous.length ? bilanDoigt(q, tous.map(([x, y]) => [x * dim[0], y * dim[1]])) : null;
  const montrerZone = async v => {
    setErreur(null);
    if (!exemple) { try { await reveler(v); } catch (e) { setErreur(e?.message || 'Action non enregistrée, réessayez.'); return; } }
    setZone(v); if (v) setPoints(true);
  };
  return createPortal(
    <div data-doigt-classe role="dialog" aria-modal="true" aria-label="Montre du doigt : les réponses de la classe" style={{ position: 'fixed', inset: 0, zIndex: 100002, background: '#fff', color: KIT.txt, overflowY: 'auto', textAlign: 'left' }}>
      <style>{`
        [data-doigt-classe] { padding: 12px 14px 20px; box-sizing: border-box; }
        [data-doigt-classe] .dc-corps { display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr); }
        @media (min-width: 900px) { [data-doigt-classe] { padding: 14px 24px; } [data-doigt-classe] .dc-corps { grid-template-columns: minmax(0, 1fr) minmax(300px, 30vw); align-items: start; } }`}</style>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 10 }}>
        <h2 style={{ margin: 0, fontSize: 'clamp(19px, 2.2vw, 32px)', lineHeight: 1.35, color: KIT.txt, flex: 1, minWidth: 0 }}>{q.question}</h2>
        <button ref={fermerRef} type="button" onClick={onFermer} style={{ ...styleBouton(false), minHeight: 44, flex: 'none' }}>Fermer</button>
      </div>
      <div className="dc-corps">
        <div ref={boite} style={{ minWidth: 0 }}><SchemaDoigt q={q} points={points ? tous : []} zones={zone} hauteurMax="calc(100vh - 170px)"/></div>
        <div style={{ display: 'grid', gap: 12, minWidth: 0 }}>
          <div role="status" style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 14, padding: '10px 14px' }}>
            {exemple || recu ? <><div style={{ fontSize: 'clamp(24px, 2.6vw, 38px)', fontWeight: 800, color: '#9a3412', fontVariantNumeric: 'tabular-nums', lineHeight: 1.2 }}>{n} réponse{n > 1 ? 's' : ''}</div>
              <div style={{ fontSize: 15, color: KIT.txt2, lineHeight: 1.45 }}>{exemple ? 'Exemple avec des élèves fictifs.' : n < MIN ? `Les points s’affichent à partir de ${MIN} réponses, pour que personne ne soit reconnaissable.` : 'Reçues en direct, sans aucun nom.'}</div></>
              : <div style={{ fontSize: 15, color: KIT.txt2 }}>{erreur ? 'Les réponses sont momentanément indisponibles.' : 'Lecture des réponses…'}</div>}
          </div>
          {!points && tous.length > 0 && <button type="button" onClick={() => setPoints(true)} style={{ ...styleBouton(true, BLEU), minHeight: 50, fontSize: 17 }}>Montrer les points de la classe</button>}
          {zone ? <button type="button" onClick={() => montrerZone(false)} style={{ ...styleBouton(false), minHeight: 44 }}>Cacher la réponse</button>
            : <button type="button" onClick={() => montrerZone(true)} style={{ ...styleBouton(points, VERT), minHeight: 50, fontSize: 17 }}>Montrer la réponse</button>}
          {erreur && recu && <div role="alert" style={{ fontSize: 14, color: '#b91c1c' }}>{erreur}</div>}
          {zone && <p style={{ margin: 0, fontSize: 'clamp(16px, 1.4vw, 20px)', lineHeight: 1.5 }}>{q.explication}</p>}
          {bilan && <div data-bilan-doigt style={{ display: 'grid', gap: 10, fontSize: 16, lineHeight: 1.45 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontWeight: 700 }}><span>Au bon endroit</span><span style={{ fontVariantNumeric: 'tabular-nums' }}>{bilan.ok} sur {bilan.total}</span></div>
              <div style={{ height: 10, borderRadius: 5, background: '#fed7aa', overflow: 'hidden', marginTop: 4 }}><div style={{ width: `${100 * bilan.ok / bilan.total}%`, height: '100%', background: VERT }}/></div>
            </div>
            {bilan.erreurs.map(e => <div key={e.lieu + e.piste}><b>{eleves(e.nb)} : {e.lieu}.</b> <span style={{ color: KIT.txt2 }}>{phrase(e.piste)}</span></div>)}
            {bilan.ailleurs > 0 && <div><b>{eleves(bilan.ailleurs)} : ailleurs sur le schéma.</b></div>}
          </div>}
        </div>
      </div>
    </div>, document.body);
}

// ---------- élève ----------
// envoyer(point) : promesse ; envoye : le serveur a déjà une réponse de cet élève
export function DoigtEleve({ q, revele, envoye, envoyer, onMasquer }) {
  const [moi, setMoi] = useState(null), [parti, setParti] = useState(null), [envoi, setEnvoi] = useState(false), [msg, setMsg] = useState('');
  const [dim, boite] = useDimensions();
  const change = moi && moi !== parti, retenu = revele ? parti : moi;
  const s = revele && parti && dim ? situer(q, [parti[0] * dim[0], parti[1] * dim[1]]) : null;
  const valider = async () => {
    setMsg(''); setEnvoi(true);
    try { await envoyer(moi.map(v => Math.round(v * 1000) / 1000)); setParti(moi); navigator.vibrate?.(25); }
    catch (e) { setMsg(e?.message || 'Réponse non envoyée, réessaie.'); }
    setEnvoi(false);
  };
  return createPortal(
    <section data-doigt-direct role="dialog" aria-modal="true" aria-label="Montre du doigt" style={{ position: 'fixed', inset: 0, height: '100dvh', zIndex: 2600, background: '#fff', color: KIT.txt, overflowY: 'auto', textAlign: 'left', padding: '12px 12px calc(20px + env(safe-area-inset-bottom))', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <b style={{ fontSize: 15, color: '#b91c1c' }}>● Montre du doigt</b>
          <button type="button" onClick={onMasquer} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Revenir au site</button>
        </div>
        <p style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.45, margin: '10px 0' }}>{q.question}</p>
        <div ref={boite}><SchemaDoigt q={q} moi={retenu} zones={revele} onPoint={revele || envoi ? undefined : setMoi} largeurMax={560}/></div>
        {!revele && <button type="button" onClick={valider} disabled={!change || envoi} style={{ ...styleBouton(true, change ? VERT : '#64748b'), width: '100%', minHeight: 52, fontSize: 17, marginTop: 12 }}>
          {envoi ? 'Envoi…' : !moi ? 'Touche le schéma' : parti || envoye ? (change ? 'Changer ma réponse' : 'Réponse envoyée') : 'Envoyer ma réponse'}</button>}
        <div role="status" style={{ fontSize: 16, lineHeight: 1.5, marginTop: 10 }}>
          {msg ? <span style={{ color: '#b91c1c', fontWeight: 700 }}>{msg}</span>
            : revele ? <>
              {s && <p style={{ margin: '0 0 8px', padding: '10px 12px', borderRadius: 12, background: s.ok ? '#dcfce7' : '#ffedd5' }}><b>{s.ok ? 'Bien vu, tu as montré le bon endroit.' : s.erreur ? `Tu as montré ${s.erreur[1]}.` : 'Ce n’est pas le bon endroit : regarde la zone verte.'}</b>{s.erreur ? ` ${phrase(s.erreur[2])}` : ''}</p>}
              <p style={{ margin: 0 }}>{q.explication}</p></>
            : (parti || envoye) && !change ? <span style={{ color: VERT, fontWeight: 700 }}>Réponse envoyée. Regarde le tableau.{parti ? ' Tu peux encore changer d’avis.' : ''}</span> : null}
        </div>
      </div>
    </section>, document.body);
}
