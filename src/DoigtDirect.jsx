import { useId, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { KIT, styleBouton, stylePetitBouton } from './commun';
import { FigureDirect } from './simulations/DirectFigures';
import { CadreClasse, Barre } from './CadreClasse';
import { useDimensions } from './useDimensions';
import { contour, situer, bilanDoigt, lisibles, pointsExemple } from './doigtModele';

// ====================================================
//  « MONTRE DU DOIGT » (supabase/88) : l'élève touche un endroit du schéma ; le professeur projette les points de la classe,
//  SANS AUCUN NOM (carte de chaleur), puis la bonne zone. Lancement et envoi : PariDirect.jsx. Questions : doigtListe.js.
//  Un point est une fraction [x, y] de la largeur et de la hauteur du schéma : il tombe au même endroit sur tous les écrans.
// ====================================================
const VERT = '#15803d', BLEU = '#0b4f94', OR = '#c2410c', MARGE_FIGURE = 9;        // FigureDirect : 8 de marge + 1 de bordure
const phrase = t => `${t[0].toUpperCase()}${t.slice(1)}.`;
const eleves = n => `${n} élève${n > 1 ? 's' : ''}`;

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
      {/* certains schémas viennent d’un autre exercice : on masque ce qui ne concerne pas la question (classe « hors-doigt ») */}
      <style>{'[data-schema-doigt] .hors-doigt{display:none}'}</style>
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

// ---------- professeur : écran à projeter (cadre commun : CadreClasse.jsx) ----------
// lire() → { recus, traces, etat } ; exemple : élèves fictifs, rien n'est lu ni envoyé
export function DoigtClasse({ q, lire, reveler, exemple = false, onFermer, suite, passe, integre, reponseEssai, onZone }) {
  const [dim, boite] = useDimensions();
  const fictifs = useMemo(() => (exemple && dim ? pointsExemple(q, ...dim) : []), [exemple, dim, q]);
  return <CadreClasse titre={q.question} nomVoir="Montrer les points de la classe" lire={lire} reveler={reveler} exemple={exemple} fictifs={fictifs} onFermer={onFermer} suite={suite} passe={passe} integre={integre} reponseEssai={reponseEssai} onZone={onZone}
    visuel={({ tous, points, zone }) => <div ref={boite} style={{ minWidth: 0 }}><SchemaDoigt q={q} points={points ? tous : []} zones={zone} hauteurMax="calc(100vh - 170px)"/></div>}>
    {({ tous, zone }) => {
      const bilan = zone && dim && tous.length ? bilanDoigt(q, lisibles(tous).map(([x, y]) => [x * dim[0], y * dim[1]])) : null;
      return <>
        {zone && <p style={{ margin: 0, fontSize: 'clamp(16px, 1.4vw, 20px)', lineHeight: 1.5 }}>{q.explication}</p>}
        {bilan && <div data-bilan-doigt style={{ display: 'grid', gap: 10, fontSize: 16, lineHeight: 1.45 }}>
          <Barre titre="Au bon endroit" nb={bilan.ok} total={bilan.total}/>
          {bilan.erreurs.map(e => <div key={e.lieu + e.piste}><b>{eleves(e.nb)} : {e.lieu}.</b> <span style={{ color: KIT.txt2 }}>{phrase(e.piste)}</span></div>)}
          {bilan.ailleurs > 0 && <div><b>{eleves(bilan.ailleurs)} : ailleurs sur le schéma.</b></div>}
        </div>}
      </>;
    }}
  </CadreClasse>;
}

// ---------- élève ----------
// envoyer(point) : promesse ; envoye : le serveur a déjà une réponse de cet élève
export function DoigtEleve({ q, revele, envoye, envoyer, onMasquer, integre = false }) {
  const [moi, setMoi] = useState(null), [parti, setParti] = useState(null), [envoi, setEnvoi] = useState(false), [msg, setMsg] = useState('');
  const [dim, boite] = useDimensions();
  const change = moi && moi !== parti, retenu = revele ? parti : moi;
  const s = revele && parti && dim ? situer(q, [parti[0] * dim[0], parti[1] * dim[1]]) : null;
  const valider = async () => {
    setMsg(''); setEnvoi(true);
    try { await envoyer(moi.map(v => Math.round(v * 1000) / 1000), dim ? [Math.round(moi[0] * dim[0]), Math.round(moi[1] * dim[1])] : undefined); setParti(moi); navigator.vibrate?.(25); }
    catch (e) { setMsg(e?.message || 'Réponse non envoyée, réessaie.'); }
    setEnvoi(false);
  };
  const ecran = (
    <section data-doigt-direct role={integre ? 'region' : 'dialog'} aria-modal={integre ? undefined : 'true'} aria-label="Montre du doigt" style={integre ? { color: KIT.txt, textAlign: 'left', paddingTop: 6 } : { position: 'fixed', inset: 0, height: '100dvh', zIndex: 2600, background: '#fff', color: KIT.txt, overflowY: 'auto', textAlign: 'left', padding: '12px 12px calc(20px + env(safe-area-inset-bottom))', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <b style={{ fontSize: 15, color: '#b91c1c' }}>● Montre du doigt</b>
          {!integre && <button type="button" onClick={onMasquer} style={{ ...stylePetitBouton(false), minHeight: 44 }}>Revenir au site</button>}
        </div>
        <p style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.45, margin: '10px 0' }}>{q.question}</p>
        <div ref={boite}><SchemaDoigt q={q} moi={retenu} zones={revele} onPoint={revele || envoi ? undefined : setMoi} largeurMax={560}/></div>
        {!revele && <button type="button" onClick={valider} disabled={!change || envoi} style={{ ...styleBouton(true, change ? VERT : '#64748b'), width: '100%', minHeight: 52, fontSize: 17, marginTop: 12 }}>
          {envoi ? 'Envoi…' : !moi ? 'Touche le schéma' : parti || envoye ? (change ? 'Changer ma réponse' : 'Réponse envoyée') : 'Envoyer ma réponse'}</button>}
        <div role="status" style={{ fontSize: 16, lineHeight: 1.5, marginTop: 10 }}>
          {msg ? <span style={{ color: '#b91c1c', fontWeight: 700 }}>{msg}</span>
            : revele ? <>
              {s && <p style={{ margin: '0 0 8px', padding: '10px 12px', borderRadius: 12, background: s.ok ? '#dcfce7' : '#ffedd5' }}><b>{s.ok ? 'Tu avais juste : tu as montré le bon endroit.' : s.erreur ? `Tu as montré ${s.erreur[1]}.` : 'Ce n’est pas le bon endroit : regarde la zone verte.'}</b>{s.erreur ? ` ${phrase(s.erreur[2])}` : ''}</p>}
              {s && !s.ok && <p style={{ margin: '0 0 8px', fontWeight: 700 }}>Ce n’est pas grave, et ce n’est pas noté.</p>}
              <p style={{ margin: 0 }}>{q.explication}</p></>
            : (parti || envoye) && !change ? <span style={{ color: VERT, fontWeight: 700 }}>Réponse envoyée. Regarde le tableau.{parti ? ' Tu peux encore changer d’avis.' : ''}</span> : null}
        </div>
      </div>
    </section>);
  return integre ? ecran : createPortal(ecran, document.body);
}
