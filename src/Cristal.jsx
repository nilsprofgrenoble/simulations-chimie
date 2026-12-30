import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { chapitreDe } from './chapitres';
import { sansEmoji } from './Pictos';
import { rest, rpcPublic } from './serveur';
import * as M from './cristalModele';

// ====================================================
//  Le cristal de la classe : une géode de quartz (questions en direct, supabase/94) et de pyrite (étoiles des exercices, supabase/96).
//  Modèle : cristalModele.js et geode/formes.js ; 3D : geode/rendu.js ; exercice → chapitre : cristalEtoiles.js.
//  Toujours sans aucun nom d'élève. Sans 3D sur l'appareil, un flocon dessiné à plat la remplace.
//  CristalFin : fin de séance (tableau et téléphone), les cristaux de la séance poussent.
//  CarteCristal : la même pour le professeur et pour l'élève (vivante, posée sur la page claire) ; elle ouvre CristalPage,
//  de nuit, où une pierre se fend sur les cristaux (année, vitrine des classes).
// ====================================================
const NUIT = '#06293c', CIEL = '#c9f2fa';
const REGLE = 'Un grain de quartz par bonne réponse, et un de plus quand une réponse fausse devient juste.';
const nomChapitre = c => { const x = chapitreDe(c); return x ? sansEmoji(x.label) : null; };
const calme = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const pluriel = (n, mot) => `${n.toLocaleString('fr-FR')} ${mot}${n > 1 ? 's' : ''}`;
const dateCourte = j => new Date(`${j}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });

// Cristaux visibles de l'appelant ; [] tant que le script 94 n'est pas installé, ou sans réseau.
const lireCristaux = async (jeton = null) => {
  try { return ((jeton ? await rpcPublic('cristaux', { p_jeton: jeton }) : await rest('rpc/cristaux', { method: 'POST', corps: {} })) || []).map(c => ({ ...c, couches: M.ranger(c.couches, nomChapitre) })); }
  catch { return []; }
};
const useCristaux = jeton => {
  const [l, setL] = useState(null);
  useEffect(() => { let v = true; lireCristaux(jeton).then(x => { if (v) setL(x); }); return () => { v = false; }; }, [jeton]);
  return l;
};

// Étoiles de la classe par chapitre : null pendant la lecture ; [] sans le script 96, sans réseau, ou sous 3 élèves.
function useEtoiles(k, jeton = null) {
  const [r, setR] = useState(null), id = k?.id, couches = k?.couches;
  useEffect(() => {
    if (!id) return undefined;
    let v = true; const fin = l => { if (v) setR({ id, l }); };
    (jeton ? rpcPublic('cristal_etoiles', { c: id, p_jeton: jeton }) : rest('rpc/cristal_etoiles', { method: 'POST', corps: { c: id } }))
      .then(l => (l?.length ? import('./cristalEtoiles').then(E => E.etoilesParChapitre(l, couches)) : [])).then(fin).catch(() => fin([]));
    return () => { v = false; };
  }, [id, couches, jeton]);
  return r && r.id === id ? r.l : null;
}

function dessinerGlace(c, graine, coul) {
  const W = c.clientWidth, H = c.clientHeight, d = Math.min(2, window.devicePixelRatio || 1), n = coul.length, L = M.glace(graine, Math.max(n, 60)), x = c.getContext('2d'); c.width = W * d; c.height = H * d; x.scale(d, d);
  let R = 4; for (const [a, b] of L) R = Math.max(R, Math.hypot(a + b / 2, b * .866));
  const e = Math.min(W, H) * .47 / (R + 1), r = e * .545;
  for (let i = 0; i < n; i++) { const a = W / 2 + (L[i][0] + L[i][1] / 2) * e, b = H / 2 + L[i][1] * .866 * e; x.fillStyle = coul[i]; x.beginPath(); for (let k = 0; k < 6; k++) x.lineTo(a + r * Math.cos(Math.PI / 6 + k * Math.PI / 3), b + r * Math.sin(Math.PI / 6 + k * Math.PI / 3)); x.fill(); }
}
const Plat = ({ graine, couches, style }) => {
  const ref = useRef(null);
  useEffect(() => { const c = ref.current, o = new ResizeObserver(() => dessinerGlace(c, graine, M.teintes(couches))); o.observe(c); return () => o.disconnect(); }, [graine, couches]);
  return <canvas ref={ref} aria-hidden="true" data-cristal-plat style={{ display: 'block', width: '100%', height: '100%', ...style }}/>;
};

/** Image fixe de la géode (carte, vitrine). */
function CristalImage({ graine, couches, etoiles, style, label = 'Le cristal de la classe' }) {
  const ref = useRef(null), [plat, setPlat] = useState(false);
  useEffect(() => { if (!etoiles) return undefined; let v = true; import('./geode/rendu').then(R => { if (v && ref.current) R.photo(ref.current, { graine, couches, etoiles }); }).catch(() => { if (v) setPlat(true); }); return () => { v = false; }; }, [graine, couches, etoiles]);
  return <div role="img" aria-label={label} data-cristal={M.total(couches)} style={{ borderRadius: 14, overflow: 'hidden', ...style }}>{plat ? <Plat graine={graine} couches={couches}/> : <canvas ref={ref} aria-hidden="true" style={{ display: 'block', width: '100%', height: '100%' }}/>}</div>;
}

// Géode vivante. commande : reçoit { montrer, pousser, seance, ouvrir, eclairer } quand elle est prête. arrivent : nombre de grains (les derniers) qui volent jusqu'à elle à l'arrivée.
// etoiles : par chapitre, null tant qu'elles se lisent (la géode attend). clair : sans cadre, sur la page blanche. ouverture : une pierre se fend et la révèle.
// aPlat : prévient que l'appareil n'a pas de 3D ; platJusqua : les couches à dessiner alors.
// tactile : zoom et rotation dans tous les sens (page plein écran) ; sinon le doigt peut encore faire défiler la page.
export function Cristal({ graine, couches, etoiles, arrivent = 0, clair = false, ouverture = false, tactile = false, commande, toucher, aPlat, platJusqua = couches, style, label = 'Le cristal de la classe' }) {
  const ref = useRef(null), [etat, setEtat] = useState('attente'), suite = useRef({}), n = M.total(couches);
  useEffect(() => { suite.current = { commande, toucher, aPlat }; });
  useEffect(() => {
    if (!etoiles) return undefined;
    let v = true, g = null;
    import('./geode/rendu').then(R => {
      if (!v || !ref.current) return;
      g = R.vivante(ref.current, { graine, couches, etoiles, t: n - arrivent, calme: calme(), tactile, fond: clair ? 'clair' : 'nuit', toucher: (i, chap) => suite.current.toucher?.(couches[i], chap) });
      if (arrivent) g.seance(n - arrivent, n);
      if (ouverture) g.ouvrir();
      suite.current.commande?.(g); setEtat('pret');
    }).catch(() => { if (v) { setEtat('plat'); suite.current.aPlat?.(); } });
    return () => { v = false; suite.current.commande?.(null); g?.fermer(); };
  }, [graine, couches, etoiles, arrivent, n, tactile, clair, ouverture]);
  return <div ref={ref} role="img" aria-label={label} data-cristal={n} data-cristal-etat={etat} style={{ position: 'relative', overflow: 'hidden', ...(clair && etat !== 'plat' ? FONDU : { borderRadius: 16, background: clair ? NUIT : '#050309' }), ...style }}>
    {etat === 'attente' && <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: clair ? '#475569' : CIEL }}>Le cristal arrive…</span>}
    {etat === 'plat' && <Plat graine={graine} couches={platJusqua}/>}
  </div>;
}

// L'ombre de la géode s'efface avant les bords : aucun cadre visible sur la page.
const MASQUE = 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent), linear-gradient(#000 85%, transparent)';
const FONDU = { WebkitMaskImage: MASQUE, maskImage: MASQUE, WebkitMaskComposite: 'source-in', maskComposite: 'intersect' };
const Nuit = ({ children, style, ...p }) => <section {...p} style={{ background: NUIT, color: '#fff', borderRadius: 20, padding: 16, textAlign: 'left', boxSizing: 'border-box', ...style }}>{children}</section>;
const styleClair = { minHeight: 48, borderRadius: 12, border: 0, background: '#ffd13b', color: '#1b2a33', font: 'inherit', fontWeight: 800, fontSize: 16, padding: '10px 18px', cursor: 'pointer' };
const styleSombre = actif => ({ minHeight: 44, borderRadius: 12, border: `2px solid ${actif ? '#ffd13b' : '#4f7488'}`, background: actif ? '#ffd13b' : 'transparent', color: actif ? '#1b2a33' : '#fff', font: 'inherit', fontWeight: 700, fontSize: 15, padding: '8px 14px', cursor: 'pointer' });

// Fin de séance. gros : écran projeté. eleve : phrase adressée à l'élève. Rien si la séance n'a rien ajouté au cristal.
export function CristalFin({ classeId, seanceId, jeton = null, gros = false, eleve = false }) {
  const l = useCristaux(jeton), k = l && (classeId ? l.find(c => c.id === classeId) : l[0]), etoiles = useEtoiles(k, jeton);
  const s = seanceId || k?.seance, couches = useMemo(() => (k ? M.enDernier(k.couches, s) : []), [k, s]);
  const gain = s ? M.total(couches.filter(c => c.s === s)) : 0;   // seance : donnée par le serveur à l'élève sans compte
  if (!gain) return null;
  return <Nuit data-cristal-fin style={gros ? { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 28px', margin: '22px 0 0' } : undefined}>
    <Cristal graine={k.id} couches={couches} etoiles={etoiles} arrivent={gain} style={{ height: gros ? 'clamp(260px, calc(52 * var(--ph, 1vh)), 560px)' : 260, flex: '1 1 300px', minWidth: 0 }}/>
    <div style={{ flex: '1 1 260px', minWidth: 0, lineHeight: 1.4, marginTop: gros ? 0 : 12 }}>
      <b style={{ display: 'block', fontSize: gros ? 'clamp(22px, calc(2.6 * var(--pw, 1vw)), 38px)' : 19, lineHeight: 1.2 }}>{eleve ? 'Le cristal de ta classe' : 'Le cristal de la classe'}</b>
      <span style={{ display: 'block', marginTop: 6, color: '#ffd13b', fontWeight: 800, fontSize: gros ? 'clamp(20px, calc(2.2 * var(--pw, 1vw)), 32px)' : 17 }}>{pluriel(gain, 'grain')} de quartz de plus aujourd’hui</span>
      <span style={{ display: 'block', marginTop: 6, color: CIEL, fontSize: gros ? 'clamp(16px, calc(1.5 * var(--pw, 1vw)), 22px)' : 15 }}>{REGLE}</span>
    </div>
  </Nuit>;
}

// Toute la page : la géode, la remontée dans l'année, les chapitres à éclairer, et la vitrine de toutes les classes (sans aucun nombre).
function CristalPage({ cristaux, depart, prof, onFermer }) {
  const [id, setId] = useState(depart), [vitrine, setVitrine] = useState(false), [chap, setChap] = useState(null), [mot, setMot] = useState('Faites-le tourner, touchez un cristal'), geode = useRef(null), [plat, setPlat] = useState(false);
  const k = cristaux.find(c => c.id === id) || cristaux[0], etoiles = useEtoiles(k), nbEtoiles = M.totalEtoiles(etoiles || []), pas = useMemo(() => M.etapes(k.couches), [k]), [i, setI] = useState(null);
  const ou = Math.min(i ?? pas.length - 1, pas.length - 1), jusqua = p => M.total(k.couches.slice(0, pas[p]?.fin ?? 0));
  const vues = useMemo(() => k.couches.slice(0, pas[ou]?.fin ?? 0), [k, pas, ou]), pleines = cristaux.filter(c => c.couches.length || c.id === k.id);
  const recevoir = useCallback(g => { geode.current = g; }, []), sansRelief = useCallback(() => setPlat(true), []), fermer = useRef(null);
  const aller = p => { setI(p); setChap(null); geode.current?.eclairer(null); geode.current?.montrer(jusqua(p)); };
  const eclairer = c => { const x = c === chap ? null : c; setChap(x); geode.current?.eclairer(x); };
  const quitter = suite => { setChap(null); setI(null); suite(); };
  useEffect(() => { if (!mot) return undefined; const t = setTimeout(() => setMot(''), 6000); return () => clearTimeout(t); }, [mot]);
  useEffect(() => {
    const f = e => { if (e.key === 'Escape') onFermer(); }, avant = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden'; window.addEventListener('keydown', f); fermer.current?.focus();
    return () => { document.documentElement.style.overflow = avant; window.removeEventListener('keydown', f); };
  }, [onFermer]);
  return createPortal(<div data-cristal-page role="dialog" aria-modal="true" aria-label="Le cristal de la classe" style={{ position: 'fixed', inset: 0, zIndex: 100003, background: NUIT, color: '#fff', overflowY: 'auto', textAlign: 'left', padding: 'max(12px, env(safe-area-inset-top)) clamp(14px, 3vw, 40px) 24px', boxSizing: 'border-box' }}>
    <style>{`
      .cr-corps { display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr); margin-top: 12px; } .cr-geode { height: min(54vh, 100vw); }
      .cr-vitrine { display: grid; gap: 20px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); margin-top: 14px; }
      .cr-chap { display: grid; grid-template-columns: 20px minmax(0, 1fr) auto; gap: 10px; align-items: center; width: 100%; min-height: 44px; text-align: left; font: inherit; line-height: 1.3; color: #fff; background: none; border: 2px solid transparent; border-radius: 12px; padding: 5px 8px; cursor: pointer; } .cr-chap[aria-pressed=true] { background: #134259; border-color: #ffd13b; }
      @media (min-width: 900px) { .cr-corps { grid-template-columns: minmax(0, 1.8fr) minmax(300px, 1fr); align-items: start; } .cr-geode { height: calc(100vh - 110px); position: sticky; top: 0; } }`}</style>
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
      <h2 style={{ margin: 0, flex: '1 1 220px', fontSize: 'clamp(22px, 2.6vw, 36px)', lineHeight: 1.2, color: '#fff' }}>{vitrine ? 'Les cristaux de nos classes' : prof ? `Le cristal de la classe\u00a0: ${k.nom}` : 'Le cristal de ta classe'}</h2>
      {prof && pleines.length > 1 && <button type="button" data-vitrine onClick={() => quitter(() => setVitrine(v => !v))} style={styleSombre(vitrine)}>{vitrine ? 'Une seule classe' : 'Toutes mes classes'}</button>}
      <button ref={fermer} type="button" data-cristal-fermer onClick={onFermer} style={styleSombre(false)}>Fermer</button>
    </div>
    {vitrine ? <div className="cr-vitrine">{pleines.map(c => <button key={c.id} type="button" onClick={() => quitter(() => { setId(c.id); setVitrine(false); })} style={{ background: 'none', border: 0, padding: 0, color: '#fff', font: 'inherit', cursor: 'pointer' }}>
      <ImageClasse c={c}/><b style={{ display: 'block', marginTop: 8, fontSize: 'clamp(20px, 2vw, 30px)' }}>{c.nom}</b></button>)}</div>
      : <div className="cr-corps">
        <div className="cr-geode" style={{ position: 'relative' }}>
          <Cristal key={k.id} graine={k.id} couches={k.couches} etoiles={etoiles} ouverture tactile commande={recevoir} aPlat={sansRelief} platJusqua={vues} toucher={(c, ch) => { const p = ch !== null && etoiles.find(x => x.chap === ch); setMot(p ? `${p.nom}\u00a0: ${pluriel(p.e, 'étoile')} aux exercices` : `${dateCourte(c.j)}, ${c.nom}\u00a0: ${pluriel(c.n, 'grain')} de quartz`); }} style={{ height: '100%' }}/>
          <div role="status" data-cristal-mot style={{ position: 'absolute', left: 12, right: 12, bottom: 12, display: 'grid', justifyItems: 'center', pointerEvents: 'none' }}>{mot && !plat && <span style={{ background: `${NUIT}ee`, borderRadius: 12, padding: '8px 14px', fontWeight: 600, textAlign: 'center', lineHeight: 1.35 }}>{mot}</span>}</div>
        </div>
        <div style={{ display: 'grid', gap: 14, fontSize: 16, lineHeight: 1.45, minWidth: 0 }}>
          <div>{(M.total(vues) > 0 || !nbEtoiles) && <b data-cristal-total style={{ fontSize: 'clamp(24px, 2.6vw, 38px)', color: '#ffd13b' }}>{pluriel(M.total(vues), 'grain')} de quartz</b>}
            {nbEtoiles > 0 && <b data-cristal-etoiles style={{ display: 'block', fontSize: 'clamp(18px, 1.8vw, 26px)', color: '#e9cf8a' }}>{pluriel(nbEtoiles, 'étoile')} en pyrite à ce jour</b>}
            <div style={{ color: CIEL, marginTop: 4 }}>{REGLE}{nbEtoiles > 0 ? ' Les étoiles des exercices font pousser les cubes dorés, au pied des quartz du même chapitre.' : ''} Le cristal ne montre jamais qui a gagné quoi.</div></div>
          {pas.length > 1 && <label style={{ display: 'grid', gap: 6 }}><span>Au fil des séances&nbsp;: <b>{dateCourte(pas[ou].j)}</b></span>
            <input data-cristal-temps type="range" min={0} max={pas.length - 1} value={ou} onChange={e => aller(+e.target.value)} style={{ width: '100%', height: 32, accentColor: '#ffd13b' }}/></label>}
          {!plat && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {pas.length > 0 && <button type="button" data-revoir onClick={() => geode.current?.seance(ou ? jusqua(ou - 1) : 0, jusqua(ou))} style={styleClair}>Revoir cette séance</button>}
            {pas.length > 1 && <button type="button" data-annee onClick={() => { setI(null); setChap(null); geode.current?.eclairer(null); geode.current?.pousser(0, jusqua(pas.length - 1), Math.min(18, 3 + pas.length * .7)); }} style={styleSombre(false)}>Voir grandir l’année</button>}
            {!calme() && <button type="button" data-ouverture onClick={() => geode.current?.ouvrir()} style={styleSombre(false)}>Rouvrir la pierre</button>}
          </div>}
          <ul data-cristal-legende aria-label="Chapitres, à toucher pour les éclairer" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 2 }}>{M.legende(vues, etoiles || []).map(c => <li key={c.chap}><button type="button" className="cr-chap" aria-pressed={chap === c.chap} disabled={plat} onClick={() => eclairer(c.chap)}>
            <span aria-hidden="true" style={{ width: 20, height: 20, borderRadius: 6, background: c.coul }}/><span>{c.nom}<span style={{ display: 'block', color: CIEL, fontSize: 14 }}>{c.pierre}</span></span><b style={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>{c.n > 0 && c.n}{c.e > 0 && <span style={{ display: 'block', color: '#e9cf8a', fontSize: 14 }}>{c.e.toLocaleString('fr-FR')}&nbsp;★</span>}</b></button></li>)}</ul>
          <span style={{ color: CIEL, fontSize: 15 }}>Toutes ces pierres sont du quartz, SiO₂. Le prisme a six pans et les faces de la pointe ont la vraie inclinaison. La couleur vient de traces d’autres éléments (du fer dans l’améthyste) ou de fines inclusions d’autres minéraux. {nbEtoiles > 0 ? ' Les cubes dorés sont de la pyrite, FeS₂ : on la trouve réellement avec du quartz, et ses faces portent de fines stries.' : ''} Dans une vraie géode, les cristaux tapissent l’intérieur d’une cavité, et l’on n’y trouve jamais autant de variétés.</span>
        </div>
      </div>}
  </div>, document.body);
}

const ImageClasse = ({ c }) => <CristalImage graine={c.id} couches={c.couches} etoiles={useEtoiles(c)} label={`Cristal de ${c.nom}`} style={{ height: 'min(60vh, 340px)' }}/>;

// Aperçu avec bouton. classeId vide : la classe de l'élève. vide : phrase à montrer tant que le cristal n'a pas commencé (sinon rien).
// Même carte pour l'élève et le professeur : empilée sur téléphone, géode à côté du texte quand il y a la place.
const CARTE = `.cri-carte { display: grid; grid-template: "texte" "geode" "pied" / minmax(0, 1fr); }
.cri-pied { grid-area: pied; display: flex; gap: 8px 16px; align-items: center; flex-wrap: wrap; line-height: 1.4; }
.cri-bouton { border: none; border-radius: 12px; padding: 11px 20px; font: inherit; font-weight: 800; font-size: 15px; cursor: pointer; color: #3a2500; background: #f5a31a; }
.cri-bouton:hover { background: #ffb83d; }
@container (min-width: 700px) { .cri-carte { grid-template: "geode texte" auto "geode pied" auto / minmax(0, 1.25fr) minmax(0, 1fr); align-content: center; gap: 12px 24px; }
  .cri-carte > :first-child { align-self: end; } .cri-pied { align-self: start; flex-direction: column; align-items: flex-start; gap: 12px; } .cri-pied > div { flex: none !important; } }`;

export function CarteCristal({ classeId, prof = false, vide = null }) {
  const l = useCristaux(null), [ouvert, setOuvert] = useState(false), fermer = () => setOuvert(false), k = l && (classeId ? l.find(c => c.id === classeId) : l[0]), etoiles = useEtoiles(k), nbEtoiles = M.totalEtoiles(etoiles || []);
  const derniere = k?.couches[k.couches.length - 1], gain = derniere ? M.total(k.couches.filter(c => c.s === derniere.s && c.j === derniere.j)) : 0;
  if (!k || (!k.couches.length && !etoiles)) return null;
  const nom = prof ? 'Le cristal de la classe' : 'Le cristal de ta classe', gris = { color: '#475569', fontSize: 15, lineHeight: 1.45 }, titre = { margin: 0, fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 800, color: '#0c1a2e' };
  if (!k.couches.length && !nbEtoiles) return vide && <section data-cristal-vide style={{ margin: '14px 0', textAlign: 'left' }}><h3 style={titre}>{nom}</h3><div style={gris}>{vide}</div></section>;
  return <section data-cristal-carte={prof ? 'prof' : 'eleve'} aria-label={nom} style={{ containerType: 'inline-size', textAlign: 'left', margin: '18px 0', color: '#0c1a2e' }}>
    <style>{CARTE}</style>
    <div className="cri-carte">
      <div style={{ gridArea: 'texte' }}><h3 style={titre}>{nom}</h3>
        <div style={gris}>{prof ? 'Un grain de quartz par bonne réponse aux questions en direct, et les étoiles des exercices en pyrite dorée.' : 'Il grandit avec les questions en direct et avec vos étoiles aux exercices.'} Le cristal ne montre jamais qui a gagné quoi.</div></div>
      <div style={{ gridArea: 'geode', minWidth: 0, height: 300 }}>{!ouvert && <Cristal graine={k.id} couches={k.couches} etoiles={etoiles} clair style={{ height: 300 }}/>}</div>
      <div className="cri-pied">
        <div style={{ flex: '1 1 190px' }}>{gain > 0 && <b style={{ display: 'block', fontSize: 17 }}>{pluriel(gain, 'grain')} de plus à la dernière séance</b>}
          <span style={gris}>{[k.couches.length && `${pluriel(M.total(k.couches), 'grain')} de quartz`, nbEtoiles && pluriel(nbEtoiles, 'étoile')].filter(Boolean).join(', ')}</span></div>
        <button type="button" data-ouvrir-cristal className="cri-bouton" onClick={() => setOuvert(true)}>{prof ? 'Le montrer au tableau' : 'Le voir en grand'}</button></div>
    </div>
    {ouvert && <CristalPage cristaux={prof ? l : [k]} depart={k.id} prof={prof} onFermer={fermer}/>}
  </section>;
}
