import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { KIT, styleBouton, stylePetitBouton, useEtatPersistant } from './commun';
import { Pic } from './Pictos';
import { rest } from './serveur';
import { PariPapier } from './PariPapier';
import { W, H, echelles } from './pariGeometrie';
import { N } from './pariModele';
import { BarreSuite } from './CadreClasse';
import { MIN_AFFICHE, nettoyer, mediane, bilan, parisExemple } from './pariClasseModele';

// ====================================================
//  LES PARIS DE LA CLASSE (professeur, à projeter) : tous les tracés superposés, SANS AUCUN NOM, puis la vraie courbe.
//  Données : rpc paris_classe (supabase/86), qui ne renvoie ni identifiant ni heure, et rien en dessous de 3 paris.
//  L'exemple (« élèves fictifs ») ne lit et n'envoie rien : il est fabriqué par pariClasseModele.js.
// ====================================================
const OR = '#ea8a0c', BLEU = '#0369a1', VIOLET = '#7c3aed', DUREE = 5000, RYTHME = 4000, EXEMPLE = 'exemple';
const calme = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const minuit = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString(); };
const pluriel = (n, mot) => `${n} ${n > 1 ? mot.replace(/(?= |$)/g, 's') : mot}`;

export default function ParisClasse({ cle, axes, reference, retours, nomReference, onFermer, direct, suite }) {
  const { xMax, yMax } = axes;
  const [choix, setChoix] = useEtatPersistant('bandeau-paris-classe', { classe: null });     // préfixe « bandeau- » : reste sur cet appareil
  const [classes, setClasses] = useState(null);              // null : en cours de lecture
  const [jour, setJour] = useState(true);                    // aujourd'hui seulement, ou tous les paris de la classe
  const [recu, setRecu] = useState(null);                    // { de, eleves, recus, traces }
  const [erreur, setErreur] = useState(null);
  const [nbEx, setNbEx] = useState(0);
  const [prog, setProg] = useState(0);                       // avancement de la vraie courbe (0 : cachée, 1 : entière)
  const [tendance, setTendance] = useState(false);
  const anim = useRef(0), fermerRef = useRef(null);
  const classe = direct ? 'direct' : choix.classe === EXEMPLE || !classes ? choix.classe : classes.some(c => c.id === choix.classe) ? choix.classe : classes[0]?.id ?? EXEMPLE;
  const enExemple = classe === EXEMPLE, demande = `${classe}|${jour}`;

  useEffect(() => {
    if (direct) return undefined;
    let vivant = true;
    rest('classes?select=id,nom&order=cree_le').then(c => { if (vivant) setClasses(c || []); }).catch(e => { if (vivant) { setClasses([]); setErreur(e.message); } });
    return () => { vivant = false; };
  }, [direct]);

  // Paris de la classe, relus toutes les 4 s tant que l'écran est visible
  useEffect(() => {
    if ((!classes && !direct) || !classe || enExemple) return undefined;
    let vivant = true, occupe = false;
    const lire = async () => {
      if (occupe || document.visibilityState === 'hidden') return;
      occupe = true;
      try {
        const r = direct ? await direct.lire() : await rest('rpc/paris_classe', { method: 'POST', corps: { p_classe: classe, p_cle: cle, p_depuis: jour ? minuit() : null } });
        if (vivant) { setRecu({ de: `${classe}|${jour}`, eleves: r.eleves, recus: r.recus, traces: nettoyer(r.traces, yMax) }); setErreur(null); }
      } catch (e) { if (vivant) setErreur(e.message); }
      occupe = false;
    };
    lire();
    const t = setInterval(lire, direct ? 2000 : RYTHME);
    return () => { vivant = false; clearInterval(t); };
  }, [classes, classe, enExemple, jour, cle, yMax, direct]);

  // Exemple : les paris fictifs arrivent un par un, comme en classe
  const fictifs = useMemo(() => parisExemple(reference, xMax, yMax), [reference, xMax, yMax]);
  useEffect(() => {
    if (!enExemple) return undefined;
    const t = setInterval(() => setNbEx(n => (calme() ? fictifs.length : Math.min(fictifs.length, n + 1))), 260);
    return () => clearInterval(t);
  }, [enExemple, fictifs]);

  useEffect(() => {
    const f = e => { if (e.key === 'Escape') onFermer(); };
    const avant = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', f); fermerRef.current?.focus();
    return () => { window.removeEventListener('keydown', f); document.documentElement.style.overflow = avant; cancelAnimationFrame(anim.current); };
  }, [onFermer]);

  const cacher = () => { cancelAnimationFrame(anim.current); setProg(0); direct?.reveler(false)?.catch(e => setErreur(e.message)); };
  const changer = c => { cancelAnimationFrame(anim.current); setProg(0); setNbEx(0); setErreur(null); setTendance(false); setChoix({ classe: c }); };
  const reveler = () => {
    direct?.reveler(true)?.catch(e => setErreur(e.message));
    if (calme()) { setProg(1); return; }
    let t0 = null;
    const pas = t => { t0 ??= t; const p = Math.min(1, (t - t0) / DUREE); setProg(Math.max(0.001, p)); if (p < 1) anim.current = requestAnimationFrame(pas); };
    anim.current = requestAnimationFrame(pas);
  };

  const vue = enExemple ? { eleves: fictifs.length, recus: nbEx, traces: nbEx >= MIN_AFFICHE ? fictifs.slice(0, nbEx) : [] } : recu?.de === demande ? recu : null;
  const traces = vue?.traces || [], n = traces.length, fini = prog === 1;
  const { X, Y } = echelles(xMax, yMax);
  const chemin = t => `M${t.map((y, i) => `${X(i / (N - 1) * xMax).toFixed(1)},${Y(y).toFixed(1)}`).join('L')}`;
  const vraie = prog > 0 ? Array.from({ length: Math.round(prog * 400) + 1 }, (_, i) => `${X(i / 400 * xMax).toFixed(1)},${Y(reference(i / 400 * xMax)).toFixed(1)}`).join('L') : null;
  const med = tendance && n ? mediane(traces) : null;
  const constats = fini && n ? bilan(traces, retours) : [];
  const vus = new Map(), cleDe = d => { const k = vus.get(d) || 0; vus.set(d, k + 1); return `${d}#${k}`; };    // deux tracés identiques : deux clés
  const legende = (c, t) => <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ width: 24, height: 5, borderRadius: 2, background: c }}/>{t}</span>;

  return createPortal(
    <div data-paris-classe role="dialog" aria-modal="true" aria-label="Les paris de la classe" style={{ position: 'fixed', inset: 0, zIndex: 100002, background: '#fff', color: KIT.txt, overflowY: 'auto', textAlign: 'left' }}>
      <style>{`
        [data-paris-classe] { padding: 12px 14px 20px; box-sizing: border-box; }
        [data-paris-classe] .pc-tete { display: flex; gap: 8px 14px; align-items: center; flex-wrap: wrap; margin-bottom: 10px; }
        [data-paris-classe] .pc-corps { display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr); }
        [data-paris-classe] .pc-svg { width: 100%; display: block; max-height: calc(100vh - 130px); }
        [data-paris-classe] .pc-trace { animation: pc-arrive .7s ease-out; }
        @keyframes pc-arrive { from { stroke-opacity: 1; stroke-width: 7; } }
        @media (min-width: 900px) { [data-paris-classe] { padding: 14px 24px; } [data-paris-classe] .pc-corps { grid-template-columns: minmax(0, 1fr) minmax(300px, 27vw); align-items: start; } }
        @media (max-width: 899px) { [data-paris-classe] .pc-fermer { order: 1; } [data-paris-classe] .pc-tete label { order: 2; } }
        @media (prefers-reduced-motion: reduce) { [data-paris-classe] .pc-trace { animation: none; } }`}</style>
      <div className="pc-tete">
        <h2 style={{ margin: 0, fontSize: 'clamp(19px, 2vw, 28px)', color: KIT.txt, flex: '1 1 200px' }}>Les paris de la classe</h2>
        {!direct && <label style={{ fontSize: 14, fontWeight: 700, color: KIT.txt2, display: 'inline-flex', gap: 8, alignItems: 'center', minWidth: 0 }}>Classe
          <select value={classe || ''} onChange={e => changer(e.target.value)} style={{ minHeight: 44, fontSize: 16, borderRadius: 10, border: `1.5px solid ${KIT.bord}`, padding: '0 10px', maxWidth: 'min(270px, 70vw)', background: '#fff', color: KIT.txt }}>
            {!classes && !enExemple && <option value={classe || ''}>…</option>}
            {(classes || []).map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
            <option value={EXEMPLE}>Exemple (élèves fictifs)</option>
          </select></label>}
        <button ref={fermerRef} type="button" onClick={onFermer} className="pc-fermer" style={{ ...styleBouton(false), minHeight: 44 }}>Fermer</button>
      </div>
      {direct?.enonce && <p style={{ margin: '0 0 10px', fontSize: 'clamp(16px, 1.7vw, 24px)', lineHeight: 1.45 }}>{direct.enonce}</p>}
      <div className="pc-corps">
        <div style={{ minWidth: 0 }}>
          <svg className="pc-svg sans-zoom" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${pluriel(n, 'pari')} superposés, sans nom${prog > 0 ? `, et ${nomReference} en bleu` : ''}.`}>
            <PariPapier {...axes}/>
            {traces.map(t => { const d = chemin(t); return <path key={cleDe(d)} className="pc-trace" d={d} fill="none" stroke={OR} strokeWidth="2.6" strokeOpacity={Math.max(0.36, Math.min(0.75, 9 / n))} strokeLinejoin="round" strokeLinecap="round"/>; })}
            {med && <><path d={chemin(med)} fill="none" stroke="white" strokeWidth="7"/><path d={chemin(med)} fill="none" stroke={VIOLET} strokeWidth="4" strokeDasharray="10 6" strokeLinejoin="round"/></>}
            {vraie && <><path d={`M${vraie}`} fill="none" stroke="white" strokeWidth="7.5" strokeLinejoin="round"/><path d={`M${vraie}`} fill="none" stroke={BLEU} strokeWidth="4.4" strokeLinejoin="round" strokeLinecap="round"/></>}
          </svg>
          <div style={{ display: 'flex', gap: '4px 18px', flexWrap: 'wrap', justifyContent: 'center', fontSize: 15, color: KIT.txt }}>
            {legende(OR, 'un pari par élève')}{med && legende(VIOLET, 'tendance de la classe')}{prog > 0 && legende(BLEU, nomReference)}</div>
        </div>
        <div style={{ display: 'grid', gap: 12, minWidth: 0 }}>
          <div role="status" style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 14, padding: '10px 14px' }}>
            {vue ? <><div style={{ fontSize: 'clamp(24px, 2.6vw, 38px)', fontWeight: 800, color: '#9a5a05', fontVariantNumeric: 'tabular-nums', lineHeight: 1.2 }}>{pluriel(vue.recus, 'pari')}</div>
              <div style={{ fontSize: 15, color: KIT.txt2, lineHeight: 1.45 }}>{direct ? 'reçus en direct' : <>pour {pluriel(vue.eleves, enExemple ? 'élève fictif' : 'élève')}{enExemple ? '' : jour ? ', aujourd’hui' : ', depuis le début'}</>}.
                {vue.recus < MIN_AFFICHE && !(enExemple) && <> Les courbes s’affichent à partir de {MIN_AFFICHE} paris, pour que personne ne soit reconnaissable.</>}</div></>
              : <div style={{ fontSize: 15, color: KIT.txt2 }}>{erreur ? 'Les paris sont momentanément indisponibles.' : 'Lecture des paris…'}</div>}
            {vue && erreur && !enExemple && <div style={{ fontSize: 14, color: '#b91c1c' }}>Connexion interrompue, nouvel essai en cours.</div>}
          </div>
          {!enExemple && !direct && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[[true, 'Aujourd’hui'], [false, 'Depuis le début']].map(([v, t]) => <button key={t} type="button" aria-pressed={jour === v} onClick={() => { cacher(); setJour(v); }} style={{ ...stylePetitBouton(jour === v, '#475569'), minHeight: 44, flex: 1 }}>{t}</button>)}</div>}
          {n > 0 && !(suite && prog === 0) && (prog === 0
            ? <button type="button" onClick={reveler} style={{ ...styleBouton(true, '#15803d'), minHeight: 50, fontSize: 17 }}>Montrer {nomReference}</button>
            : <button type="button" onClick={cacher} style={{ ...styleBouton(false), minHeight: 44 }}><Pic n="refresh"/>Cacher {nomReference}</button>)}
          {n > 0 && <label style={{ display: 'flex', gap: 10, alignItems: 'center', minHeight: 44, fontSize: 15, color: KIT.txt, cursor: 'pointer' }}>
            <input type="checkbox" checked={tendance} onChange={e => setTendance(e.target.checked)} style={{ width: 20, height: 20, flex: 'none' }}/><span>Tendance de la classe <span style={{ color: KIT.txt2, fontSize: 14 }}>(autant de paris au-dessus qu’au-dessous)</span></span></label>}
          {vue && n === 0 && !enExemple && !direct && <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: KIT.txt2 }}>Demandez aux élèves de se connecter avec leur identifiant, d’ouvrir cette simulation et de dessiner leur pari. Les tracés complets arrivent ici tout seuls.</p>}
          {constats.length > 0 && <div data-bilan style={{ display: 'grid', gap: 10 }}>
            {constats.map(c => <div key={c.cle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 16, fontWeight: 700 }}><span>{c.titre}</span><span style={{ fontVariantNumeric: 'tabular-nums' }}>{c.ok} sur {c.total} bien vu{c.ok > 1 ? 's' : ''}</span></div>
              <div style={{ height: 10, borderRadius: 5, background: '#fed7aa', overflow: 'hidden', margin: '4px 0' }}><div style={{ width: `${100 * c.ok / c.total}%`, height: '100%', background: '#15803d' }}/></div>
              {c.frequente && <div style={{ fontSize: 14, lineHeight: 1.45, color: KIT.txt2 }}>À reprendre pour {pluriel(c.frequente.nb, 'pari')} : {c.frequente.txt}</div>}
            </div>)}</div>}
        </div>
      </div>
      {suite && <BarreSuite suite={suite} revele={prog > 0} reveler={reveler}/>}
    </div>, document.body);
}
