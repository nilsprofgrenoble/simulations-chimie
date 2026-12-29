import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { chapitreDe } from './chapitres';
import { sansEmoji } from './Pictos';
import { rest, rpcPublic } from './serveur';
import * as M from './cristalModele';

// ====================================================
//  Le cristal de la classe (modèle : cristalModele.js, base : supabase/94). Dessin sur fond nuit, toujours sans aucun nom d'élève.
//  CristalFin : fin de séance (tableau et téléphone), les particules de la séance viennent se poser.
//  CarteCristal : aperçu dans l'espace du professeur ou de l'élève ; il ouvre CristalPage (année, forme, vitrine des classes).
// ====================================================
const NUIT = '#06293c', CIEL = '#c9f2fa', TAU = Math.PI * 2, DUREE = 900;
const nomChapitre = c => { const x = chapitreDe(c); return x ? sansEmoji(x.label) : null; };
const calme = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const lireForme = () => { try { return localStorage.getItem('cristal-forme') === 'sel' ? 'sel' : 'glace'; } catch { return 'glace'; } };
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

function dessinerGlace(x, W, H, L, n, coul) {
  let R = 4; for (let i = 0; i < Math.min(L.length, Math.max(n, 60)); i++) R = Math.max(R, Math.hypot(L[i][0] + L[i][1] / 2, L[i][1] * .866));
  const e = Math.min(W, H) * .47 / (R + 1), r = e * .545, P = i => [W / 2 + (L[i][0] + L[i][1] / 2) * e, H / 2 + L[i][1] * .866 * e];
  for (let i = 0; i < n; i++) {
    const [a, b] = P(i);
    x.fillStyle = coul[i]; x.beginPath(); for (let k = 0; k < 6; k++) x.lineTo(a + r * Math.cos(Math.PI / 6 + k * Math.PI / 3), b + r * Math.sin(Math.PI / 6 + k * Math.PI / 3)); x.fill();
    if (e > 3) { x.fillStyle = '#ffffff55'; x.beginPath(); x.moveTo(a, b); x.lineTo(a - r * .866, b - r * .5); x.lineTo(a, b - r); x.lineTo(a + r * .866, b - r * .5); x.fill(); }
  }
  return P;
}
function dessinerSel(x, W, H, L, n, coul, t) {
  const an = .6 + t * .25, ca = Math.cos(an), sa = Math.sin(an);
  let R = 1; for (let i = 0; i < Math.min(L.length, Math.max(n, 40)); i++) R = Math.max(R, Math.hypot(...L[i]));
  const e = Math.min(W, H) * .46 / (R + .8);
  const P = i => { const p = L[i], a = p[0] * ca - p[1] * sa, b = p[0] * sa + p[1] * ca; return [W / 2 + a * e, H / 2 - p[2] * e * .88 + b * e * .45, b * .88 + p[2] * .47]; };
  const o = []; for (let i = 0; i < n; i++) o.push([...P(i), i]); o.sort((a, b) => a[2] - b[2]);
  for (const [a, b, , i] of o) {
    const r = e * (M.estSodium(L[i]) ? .36 : .6);
    x.fillStyle = '#04202f'; x.beginPath(); x.arc(a, b, r + 1, 0, TAU); x.fill();
    x.fillStyle = coul[i]; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill();
    x.fillStyle = '#ffffff66'; x.beginPath(); x.arc(a - r * .3, b - r * .34, r * .36, 0, TAU); x.fill();
  }
  return P;
}

// arrivent : nombre de particules (les dernières) qui volent jusqu'à leur place. fixe : pas de rotation (vignettes).
export function Cristal({ graine, couches, forme = 'glace', arrivent = 0, fixe = false, style, label = 'Le cristal de la classe' }) {
  const ref = useRef(null), coul = useMemo(() => M.teintes(couches), [couches]), n = coul.length;
  const L = useMemo(() => M[forme](graine, Math.max(n, 60)), [forme, graine, n]);
  useEffect(() => {
    const c = ref.current; if (!c) return undefined;
    let raf = 0, visible = true, W = 0, H = 0; const x = c.getContext('2d'), sage = calme(), debut = performance.now();
    const vol = sage ? 0 : Math.min(arrivent, n), pas = Math.min(60, 3200 / Math.max(1, vol)), fin = vol ? vol * pas + DUREE : 0;
    const tourne = forme === 'sel' && !fixe && !sage && n <= 2500;
    const peindre = () => {
      const t = performance.now() - debut, poses = vol && t < fin ? n - vol + Math.max(0, Math.min(vol, Math.floor((t - DUREE) / pas) + 1)) : n;
      x.clearRect(0, 0, W, H);
      const P = (forme === 'sel' ? dessinerSel : dessinerGlace)(x, W, H, L, poses, coul, tourne ? t / 1000 : 0);
      for (let i = poses; i < n; i++) {
        const u = (t - (i - (n - vol)) * pas) / DUREE; if (u <= 0) break;
        const q = P(i), e = 1 - (1 - Math.min(1, u)) ** 3, k = i - (n - vol), sx = W * (.06 + .88 * ((k * 37 % 28) / 28));
        x.fillStyle = coul[i]; x.beginPath(); x.arc(sx + (q[0] - sx) * e, H + 10 + (q[1] - H - 10) * e, 7 - 3 * e, 0, TAU); x.fill();
      }
      return tourne || t < fin;
    };
    const boucle = () => { raf = 0; if (!visible) return; if (peindre()) raf = requestAnimationFrame(boucle); };
    const lancer = () => { if (!raf) raf = requestAnimationFrame(boucle); };
    const ro = new ResizeObserver(() => { const d = Math.min(2, window.devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); peindre(); lancer(); });
    const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) lancer(); });
    ro.observe(c); io.observe(c);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [L, coul, n, forme, arrivent, fixe]);
  return <canvas ref={ref} role="img" aria-label={label} data-cristal={n} style={{ display: 'block', width: '100%', ...style }}/>;
}

const Nuit = ({ children, style, ...p }) => <section {...p} style={{ background: NUIT, color: '#fff', borderRadius: 20, padding: 16, textAlign: 'left', boxSizing: 'border-box', ...style }}>{children}</section>;
const styleClair = { minHeight: 48, borderRadius: 12, border: 0, background: '#ffd13b', color: '#1b2a33', font: 'inherit', fontWeight: 800, fontSize: 16, padding: '10px 18px', cursor: 'pointer' };
const styleSombre = actif => ({ minHeight: 44, borderRadius: 12, border: `2px solid ${actif ? '#ffd13b' : '#4f7488'}`, background: actif ? '#ffd13b' : 'transparent', color: actif ? '#1b2a33' : '#fff', font: 'inherit', fontWeight: 700, fontSize: 15, padding: '8px 14px', cursor: 'pointer' });

// Fin de séance. gros : écran projeté. eleve : phrase adressée à l'élève. Rien si la séance n'a rien ajouté au cristal.
export function CristalFin({ classeId, seanceId, jeton = null, gros = false, eleve = false }) {
  const l = useCristaux(jeton), k = l && (classeId ? l.find(c => c.id === classeId) : l[0]);
  const s = seanceId || k?.seance, couches = useMemo(() => (k ? M.enDernier(k.couches, s) : []), [k, s]);
  const gain = s ? M.total(couches.filter(c => c.s === s)) : 0;   // seance : donnée par le serveur à l'élève sans compte
  if (!gain) return null;
  return <Nuit data-cristal-fin style={gros ? { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 28px', margin: '22px 0 0' } : undefined}>
    <Cristal graine={k.id} couches={couches} arrivent={gain} forme={lireForme()} style={{ height: gros ? 'clamp(240px, calc(44 * var(--ph, 1vh)), 460px)' : 240, flex: '1 1 300px', minWidth: 0 }}/>
    <div style={{ flex: '1 1 260px', minWidth: 0, lineHeight: 1.4 }}>
      <b style={{ display: 'block', fontSize: gros ? 'clamp(22px, calc(2.6 * var(--pw, 1vw)), 38px)' : 19, lineHeight: 1.2 }}>{eleve ? 'Le cristal de ta classe' : 'Le cristal de la classe'}</b>
      <span style={{ display: 'block', marginTop: 6, color: '#ffd13b', fontWeight: 800, fontSize: gros ? 'clamp(20px, calc(2.2 * var(--pw, 1vw)), 32px)' : 17 }}>{pluriel(gain, 'particule')} de plus aujourd’hui</span>
      <span style={{ display: 'block', marginTop: 6, color: CIEL, fontSize: gros ? 'clamp(16px, calc(1.5 * var(--pw, 1vw)), 22px)' : 15 }}>Une par bonne réponse, et une de plus quand une réponse fausse devient juste.</span>
    </div>
  </Nuit>;
}

// Toute la page : le cristal, la remontée dans l'année, les chapitres, et la vitrine de toutes les classes (sans aucun nombre).
function CristalPage({ cristaux, depart, prof, onFermer }) {
  const [id, setId] = useState(depart), [vitrine, setVitrine] = useState(false), [forme, setForme] = useState(lireForme);
  const k = cristaux.find(c => c.id === id) || cristaux[0], pas = M.etapes(k.couches), [i, setI] = useState(null);
  const ou = Math.min(i ?? pas.length - 1, pas.length - 1), fin = pas[ou]?.fin ?? 0;
  const vues = k.couches.slice(0, fin), pleines = cristaux.filter(c => c.couches.length);
  const choisir = f => { setForme(f); try { localStorage.setItem('cristal-forme', f); } catch { /* stockage refusé : le choix vaut pour cet écran */ } };
  const fermer = useRef(null);
  useEffect(() => {
    const f = e => { if (e.key === 'Escape') onFermer(); }, avant = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden'; window.addEventListener('keydown', f); fermer.current?.focus();
    return () => { document.documentElement.style.overflow = avant; window.removeEventListener('keydown', f); };
  }, [onFermer]);
  return createPortal(<div data-cristal-page role="dialog" aria-modal="true" aria-label="Le cristal de la classe" style={{ position: 'fixed', inset: 0, zIndex: 100003, background: NUIT, color: '#fff', overflowY: 'auto', textAlign: 'left', padding: 'max(12px, env(safe-area-inset-top)) clamp(14px, 3vw, 40px) 24px', boxSizing: 'border-box' }}>
    <style>{`
      .cr-corps { display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr); } .cr-corps canvas { height: min(58vh, 92vw); }
      .cr-vitrine { display: grid; gap: 20px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); margin-top: 14px; } .cr-vitrine canvas { height: min(60vh, 340px); }
      @media (min-width: 900px) { .cr-corps { grid-template-columns: minmax(0, 1.7fr) minmax(300px, 1fr); align-items: center; } .cr-corps canvas { height: calc(100vh - 110px); } }`}</style>
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
      <h2 style={{ margin: 0, flex: '1 1 220px', fontSize: 'clamp(22px, 2.6vw, 36px)', lineHeight: 1.2, color: '#fff' }}>{vitrine ? 'Les cristaux de nos classes' : prof ? `Le cristal de la classe\u00a0: ${k.nom}` : 'Le cristal de ta classe'}</h2>
      {prof && pleines.length > 1 && <button type="button" data-vitrine onClick={() => setVitrine(v => !v)} style={styleSombre(vitrine)}>{vitrine ? 'Une seule classe' : 'Toutes mes classes'}</button>}
      <button ref={fermer} type="button" data-cristal-fermer onClick={onFermer} style={styleSombre(false)}>Fermer</button>
    </div>
    {vitrine ? <div className="cr-vitrine">{pleines.map(c => <button key={c.id} type="button" onClick={() => { setId(c.id); setI(null); setVitrine(false); }} style={{ background: 'none', border: 0, padding: 0, color: '#fff', font: 'inherit', cursor: 'pointer' }}>
      <Cristal graine={c.id} couches={c.couches} forme={forme} fixe label={`Cristal de ${c.nom}`}/><b style={{ display: 'block', marginTop: 8, fontSize: 'clamp(20px, 2vw, 30px)' }}>{c.nom}</b></button>)}</div>
      : <div className="cr-corps">
        <Cristal graine={k.id} couches={vues} forme={forme}/>
        <div style={{ display: 'grid', gap: 14, fontSize: 16, lineHeight: 1.45, minWidth: 0 }}>
          <div><b data-cristal-total style={{ fontSize: 'clamp(24px, 2.6vw, 38px)', color: '#ffd13b' }}>{pluriel(M.total(vues), 'particule')}</b>
            <div style={{ color: CIEL }}>Une par bonne réponse aux questions en direct, et une de plus quand une réponse fausse devient juste. Le cristal ne rétrécit jamais.</div></div>
          {pas.length > 1 && <label style={{ display: 'grid', gap: 6 }}><span>Au fil des séances&nbsp;: <b>{dateCourte(pas[ou].j)}</b></span>
            <input data-cristal-temps type="range" min={0} max={pas.length - 1} value={ou} onChange={e => setI(+e.target.value)} style={{ width: '100%', height: 32, accentColor: '#ffd13b' }}/></label>}
          <ul data-cristal-legende style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 }}>{M.legende(vues).map(c => <li key={c.nom} style={{ display: 'grid', gridTemplateColumns: '18px minmax(0,1fr) auto', gap: 10, alignItems: 'start' }}>
            <span aria-hidden="true" style={{ width: 18, height: 18, borderRadius: 5, background: c.coul, marginTop: 3 }}/><span>{c.nom}</span><b style={{ fontVariantNumeric: 'tabular-nums' }}>{c.n}</b></li>)}</ul>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label="Forme du cristal">
            <button type="button" data-forme="glace" aria-pressed={forme === 'glace'} onClick={() => choisir('glace')} style={styleSombre(forme === 'glace')}>Glace</button>
            <button type="button" data-forme="sel" aria-pressed={forme === 'sel'} onClick={() => choisir('sel')} style={styleSombre(forme === 'sel')}>Sel de cuisine</button>
          </div>
          <span style={{ color: CIEL, fontSize: 14.5 }}>{forme === 'sel' ? 'Dans le sel, les ions chlorure (les grosses boules) et sodium (les petites) alternent dans les trois directions\u00a0: le cristal est cubique.' : 'Dans la glace, les molécules d’eau s’organisent en hexagones\u00a0: voilà pourquoi un flocon a six branches.'}</span>
        </div>
      </div>}
  </div>, document.body);
}

// Aperçu avec bouton. classeId vide : la classe de l'élève. vide : phrase à montrer tant que le cristal n'a pas commencé (sinon rien).
export function CarteCristal({ classeId, prof = false, vide = null }) {
  const l = useCristaux(null), [ouvert, setOuvert] = useState(false), k = l && (classeId ? l.find(c => c.id === classeId) : l[0]);
  if (!k) return null;
  if (!k.couches.length) return vide && <Nuit data-cristal-vide style={{ margin: '12px 0', padding: '14px 16px', lineHeight: 1.45 }}><b style={{ fontSize: 17 }}>Le cristal de la classe</b><div style={{ color: CIEL, fontSize: 15 }}>{vide}</div></Nuit>;
  return <Nuit data-cristal-carte style={{ margin: '12px 0', display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
    <Cristal graine={k.id} couches={k.couches} forme={lireForme()} fixe style={{ width: 130, height: 130, flex: 'none' }}/>
    <div style={{ flex: '1 1 180px', minWidth: 0, lineHeight: 1.45 }}><b style={{ fontSize: 18 }}>{prof ? 'Le cristal de la classe' : 'Le cristal de ta classe'}</b>
      <div style={{ color: CIEL, fontSize: 15 }}>{pluriel(M.total(k.couches), 'particule')}, une par bonne réponse aux questions en direct. Personne ne sait lesquelles sont à qui.</div>
      <button type="button" data-ouvrir-cristal onClick={() => setOuvert(true)} style={{ ...styleClair, marginTop: 10 }}>{prof ? 'Le montrer au tableau' : 'Le voir en grand'}</button></div>
    {ouvert && <CristalPage cristaux={prof ? l : [k]} depart={k.id} prof={prof} onFermer={() => setOuvert(false)}/>}
  </Nuit>;
}
