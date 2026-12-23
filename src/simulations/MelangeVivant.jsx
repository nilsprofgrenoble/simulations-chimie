// Tube à essais qu’on manipule : on verse (flacons à glisser ou à toucher), on ajoute un colorant, on secoue ; le mélange réagit sous les yeux.
import { useEffect, useRef, useState } from "react";
import { KIT, styleBouton, stylePetitBouton } from "../commun";
import { Pic } from "../Pictos";
import { coordSvg, useEtroit } from "./exploAnim";
import { LIQUIDES, COLORANTS, miscible } from "./solutionsModele";

const TEINTE = { eau: '#c3e0fb', huile: '#f6c445', alcool: '#dde5e9' };
const DYE = { bleu: '#0057a8', rouge: '#c2410c' };
const PLEIN = 6, VERSE = 1.3, SECOUE = 2.8; // secondes : fin du versement, fin de l’agitation, fin du repos (PLEIN)
const lisse = x => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const h = k => { const s = Math.sin(k * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); }; // pseudo-aléatoire fixe
const calme = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const nom = id => LIQUIDES[id].nom;

export default function MelangeVivant({ T, setT, petit = false }) {
  const racine = useRef(null), svg = useRef(null), etroit = useEtroit(racine, 500);
  const [prev, setPrev] = useState(T), [ev, setEv] = useState({ type: 'calme', neuf: null }), [a, setA] = useState(PLEIN);
  const [tire, setTire] = useState(null), prise = useRef(null), [aide, setAide] = useState(null);
  if (prev !== T) { // le contenu vient de changer : quelle animation ?
    setPrev(T);
    const liquides = x => [x.l1, x.l2].filter(Boolean);
    const neuf = liquides(T).find(l => !liquides(prev).includes(l));
    const col = ['bleu', 'rouge'].find(c => T[c] && !prev[c]);
    if (neuf) { setEv({ type: 'verse', neuf }); setA(0); } else if (col) { setEv({ type: 'goutte', neuf: col }); setA(0); } else { setEv({ type: 'calme', neuf: null }); setA(PLEIN); }
  }
  const joue = a < PLEIN;
  useEffect(() => {
    if (!joue) return undefined;
    let id, avant = null;
    const pas = now => { const dt = avant === null ? 0 : Math.min(0.05, (now - avant) / 1000); avant = now; setA(x => (calme() ? PLEIN : Math.min(PLEIN, x + dt))); id = requestAnimationFrame(pas); };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [joue]);

  const liquides = [...new Set([T.l1, T.l2].filter(Boolean))];
  const deux = liquides.length === 2, homog = !deux || miscible(liquides[0], liquides[1]), het = deux && !homog;
  const verse = ev.type === 'verse' ? lisse(a / VERSE) : 1;
  const agite = ev.type === 'verse' && deux && a > VERSE && a < SECOUE;
  // trouble : 0 (couches nettes) → 1 (émulsion) puis retour pendant le repos
  const trouble = !het || ev.type !== 'verse' ? 0 : a < VERSE ? 0 : a < SECOUE ? lisse((a - VERSE) / 0.5) : 1 - lisse((a - SECOUE) / (PLEIN - SECOUE));
  const fondu = deux && homog ? (ev.type === 'verse' ? lisse((a - VERSE) / (SECOUE - VERSE)) : 1) : 0;
  const ang = agite ? Math.sin((a - VERSE) * 24) * 9 : tire?.quoi === 'tube' ? Math.max(-14, Math.min(14, tire.dx / 4)) : 0;

  const W = etroit ? 380 : 620, H = etroit ? 560 : 420;
  const cx = etroit ? 210 : 230, haut = 58, bas = 372, l = 56; // tube : centre, bord, fond, demi-largeur
  const hL = 108; // hauteur d’un liquide
  // couches du fond vers le haut
  const ordre = het ? [...liquides].sort((x, y) => LIQUIDES[y].d - LIQUIDES[x].d) : liquides;
  const hauteurs = ordre.map(q => hL * (ev.type === 'verse' && q === ev.neuf ? verse : 1));
  const sous = i => hauteurs.slice(0, i).reduce((u, v) => u + v, 0);
  const couches = ordre.map((q, i) => ({ q, bas: bas - sous(i), haut: bas - sous(i + 1) }));
  const surface = bas - sous(ordre.length), total = bas - surface;
  const cols = ['bleu', 'rouge'].filter(d => T[d]);
  const soluble = (d, q) => COLORANTS[d].soluble[q];
  const solubleMel = d => liquides.some(q => soluble(d, q));
  const arrive = d => (ev.type === 'goutte' && ev.neuf === d ? lisse((a - 0.9) / 1.8) : 1);
  const teinteCouche = (d, c) => (homog ? (solubleMel(d) ? c : 0) : (soluble(d, c) ? c : 0));

  const chemin = `M ${cx - l} ${haut} L ${cx - l} ${bas - l} A ${l} ${l} 0 0 0 ${cx + l} ${bas - l} L ${cx + l} ${haut}`;
  // flacons : positions de rangement
  const places = etroit
    ? { eau: [70, 470], huile: [190, 470], alcool: [310, 470], bleu: [325, 130], rouge: [325, 250] }
    : { eau: [400, 120], huile: [485, 120], alcool: [570, 120], bleu: [440, 300], rouge: [530, 300] };

  const verser = q => {
    setAide(null);
    if (liquides.includes(q)) { setAide(`Il y a déjà ${q === 'huile' ? 'de l’huile' : 'de l’' + (q === 'alcool' ? 'alcool' : 'eau')} dans le tube.`); return; }
    if (deux) { setAide('Le tube contient déjà deux liquides : videz-le avant d’en verser un autre.'); return; }
    setT(x => (x.l1 ? { ...x, l2: q } : { ...x, l1: q, l2: null }));
  };
  const goutter = d => {
    setAide(null);
    if (!liquides.length) { setAide('Versez d’abord un liquide : un colorant a besoin d’un solvant.'); return; }
    if (T[d]) { setAide(`Le ${COLORANTS[d].nom} est déjà dans le tube.`); return; }
    setT(x => ({ ...x, [d]: true }));
  };
  const secouer = () => { setAide(null); if (!deux) { setAide('Versez deux liquides pour les agiter.'); return; } setEv({ type: 'verse', neuf: null }); setA(calme() ? PLEIN : VERSE); };
  const vider = () => { setAide(null); setT({ l1: null, l2: null, bleu: false, rouge: false }); };

  const bas_ = quoi => e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); const p = coordSvg(svg.current, e); prise.current = { quoi, X: p.X, Y: p.Y, loin: 0 }; };
  const bouge = e => { const s = prise.current; if (!s) return; const p = coordSvg(svg.current, e), dx = p.X - s.X, dy = p.Y - s.Y; s.loin = Math.max(s.loin, Math.hypot(dx, dy)); setTire({ quoi: s.quoi, dx, dy }); };
  const lache = () => {
    const s = prise.current; if (!s) return; prise.current = null;
    const t = tire; setTire(null);
    if (s.quoi === 'tube') { if (s.loin > 25) secouer(); return; }
    const faire = () => (s.quoi in DYE ? goutter(s.quoi) : verser(s.quoi));
    if (s.loin < 8) { faire(); return; }
    const [px, py] = places[s.quoi], x = px + (t?.dx || 0), yy = py + (t?.dy || 0);
    if (Math.abs(x - cx) < 130 && yy < bas) faire(); else setAide('Lâchez le flacon au-dessus du tube.');
  };
  const gestes = quoi => ({ onPointerDown: bas_(quoi), onPointerMove: bouge, onPointerUp: lache, onPointerCancel: () => { prise.current = null; setTire(null); }, style: { cursor: 'grab', touchAction: 'none' } });

  const enVerse = ev.type === 'verse' && ev.neuf && a < VERSE;
  const flacon = q => {
    let [x, yy] = places[q], incl = 0;
    if (tire?.quoi === q) { x += tire.dx; yy += tire.dy; }
    if (enVerse && ev.neuf === q) { x = cx + 62; yy = 40; incl = -112; }
    return (
      <g key={q} transform={`translate(${x} ${yy}) rotate(${incl})`} {...gestes(q)} role="button" aria-label={`Verser ${nom(q)}`} tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); verser(q); } }}>
        <rect x="-40" y="-52" width="80" height="112" fill="transparent"/>
        <path d="M -11 -46 H 11 V -30 Q 32 -22 32 -4 V 42 Q 32 52 22 52 H -22 Q -32 52 -32 42 V -4 Q -32 -22 -11 -30 Z" fill="#fff" stroke="#0f172a" strokeWidth="2.5"/>
        <path d="M -29 4 H 29 V 41 Q 29 49 21 49 H -21 Q -29 49 -29 41 Z" fill={TEINTE[q]}/>
        <rect x="-12" y="-55" width="24" height="10" rx="3" fill="#475569"/>
        <rect x="-27" y="14" width="54" height="22" rx="4" fill="#fff" opacity="0.95"/>
        <text y="30" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f172a">{q === 'alcool' ? 'alcool' : nom(q)}</text>
      </g>);
  };
  const enGoutte = ev.type === 'goutte' && a < 1.2;
  const fiole = d => {
    let [x, yy] = places[d];
    if (tire?.quoi === d) { x += tire.dx; yy += tire.dy; }
    if (enGoutte && ev.neuf === d) { x = cx; yy = 22; }
    return (
      <g key={d} transform={`translate(${x} ${yy})`} {...gestes(d)} role="button" aria-label={`Ajouter du ${COLORANTS[d].nom}`} tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goutter(d); } }}>
        <rect x="-42" y="-36" width="84" height="100" fill="transparent"/>
        <ellipse cx="0" cy="-22" rx="11" ry="13" fill="#475569"/>
        <path d="M -7 -10 H 7 L 3 20 H -3 Z" fill={DYE[d]} stroke="#0f172a" strokeWidth="1.8"/>
        {!(enGoutte && ev.neuf === d) && <><text y="40" textAnchor="middle" fontSize="14" fontWeight="800" fill={DYE[d]}>{d === 'bleu' ? 'bleu de' : 'rouge'}</text>
        <text y="56" textAnchor="middle" fontSize="14" fontWeight="800" fill={DYE[d]}>{d === 'bleu' ? 'méthylène' : 'Soudan'}</text></>}
      </g>);
  };

  const gouttes = het && trouble > 0 && Array.from({ length: 70 }, (_, k) => {
    const q = ordre[k % 2], cible = couches[k % 2];
    const xx = cx - l + 10 + h(k) * (2 * l - 20), y0 = surface + 8 + h(k + 90) * (total - 24), y1 = cible.haut + 8 + h(k + 200) * Math.max(4, cible.bas - cible.haut - 24);
    const retour = a < SECOUE ? 0 : lisse(((a - SECOUE) / (PLEIN - SECOUE)) * (1.1 + h(k + 7) * 0.9));
    const tremble = a < SECOUE ? Math.sin(a * 20 + k) * 9 : 0;
    const dye = cols.find(d => soluble(d, q));
    return <circle key={k} cx={xx + tremble * h(k + 3)} cy={y0 + (y1 - y0) * retour + tremble * h(k + 5)} r={4 + h(k + 11) * 6} fill={dye ? DYE[dye] : TEINTE[q]} stroke="#fff" strokeWidth="1" opacity={trouble > 0.05 ? Math.min(1, trouble * 1.8) : 0}/>;
  });

  const etiquette = (c, i) => {
    const ym = (c.haut + c.bas) / 2, seul = !deux || homog;
    if (seul && i > 0) return null;
    const texte = deux && homog ? ['eau + alcool', 'un seul liquide'] : [c.q === 'alcool' ? 'alcool' : nom(c.q), het ? (i === 0 ? 'en bas' : 'en haut') : ''];
    const yl = deux && homog ? bas - total / 2 : ym, x = cx - l - 14;
    return <g key={c.q} opacity={ev.type === 'verse' ? (trouble > 0.3 || a < VERSE ? 0.15 : 1) : 1}>
      <line x1={x + 4} y1={yl} x2={cx - l + 10} y2={yl} stroke="#475569" strokeWidth="1.5"/>
      <text x={x} y={yl - 2} textAnchor="end" fontSize="16" fontWeight="800" fill="#0f172a">{texte[0]}</text>
      {texte[1] && <text x={x} y={yl + 17} textAnchor="end" fontSize="14" fill="#475569">{texte[1]}</text>}
    </g>;
  };

  const phrase = !liquides.length ? 'Le tube est vide : faites glisser un flacon au-dessus, ou touchez-le.'
    : !deux ? `${liquides[0] === 'huile' ? 'De l’huile' : liquides[0] === 'eau' ? 'De l’eau' : 'De l’alcool'} seul dans le tube. Versez un deuxième liquide.`
      : joue && ev.type === 'verse' && a < SECOUE ? 'On agite le tube…' : joue && ev.type === 'verse' && het ? 'Au repos, les deux liquides se séparent…'
        : homog ? 'Un seul liquide : mélange homogène, les deux liquides sont miscibles.' : `Deux couches : mélange hétérogène, non miscibles. Le moins dense, ${ordre[1] === 'huile' ? 'l’huile' : 'l’alcool'} (d = ${String(LIQUIDES[ordre[1]].d).replace('.', ',')}), est au-dessus.`;
  const couleurs = cols.map(d => {
    const ou = homog ? (solubleMel(d) ? ['le mélange'] : []) : liquides.filter(q => soluble(d, q)).map(q => (q === 'huile' ? 'l’huile' : q === 'eau' ? 'l’eau' : 'l’alcool'));
    return { d, texte: `${COLORANTS[d].nom} : ${ou.length ? `soluble, il colore ${!deux ? (liquides[0] === 'huile' ? 'l’huile' : liquides[0] === 'eau' ? 'l’eau' : 'l’alcool') : ou.join(' et ')}` : 'non soluble, les grains restent au fond'}.` };
  });

  return (
    <div ref={racine}>
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="img" className="sans-zoom" aria-label={`Tube à essais ${liquides.length ? 'contenant ' + liquides.map(nom).join(' et ') : 'vide'}`} style={{ display: 'block', width: '100%', maxWidth: petit ? (etroit ? 270 : 500) : W, margin: '0 auto', background: 'linear-gradient(180deg,#f8fafc,#eef2ff)', borderRadius: 14, border: `1.5px solid ${KIT.bord}`, userSelect: 'none', WebkitUserSelect: 'none' }}>
        <clipPath id="mv-tube"><path d={chemin + ' Z'}/></clipPath>
        {/* paillasse */}
        <rect x={cx - 100} y={bas + 14} width="200" height="12" rx="4" fill="#b08968"/>
        <g transform={`rotate(${ang.toFixed(2)} ${cx} ${haut + 30})`}>
          <path d={chemin} fill="#fff"/>
          <g clipPath="url(#mv-tube)">
            {couches.map((c, i) => <g key={c.q}>
              <rect x={cx - l} y={c.haut} width={2 * l} height={c.bas - c.haut + (i === 0 ? 2 : 0)} fill={TEINTE[c.q]} opacity={0.9 * (1 - trouble)}/>
              {cols.map(d => teinteCouche(d, c.q) && <rect key={d} x={cx - l} y={c.haut} width={2 * l} height={c.bas - c.haut} fill={DYE[d]} opacity={(cols.length > 1 ? 0.42 : 0.62) * arrive(d) * (1 - trouble)}/>)}
            </g>)}
            {fondu > 0 && <><rect x={cx - l} y={surface} width={2 * l} height={total} fill="#a5d0f0" opacity={fondu}/>
              {cols.filter(solubleMel).map(d => <rect key={d} x={cx - l} y={surface} width={2 * l} height={total} fill={DYE[d]} opacity={(cols.length > 1 ? 0.42 : 0.62) * arrive(d) * fondu}/>)}
              {fondu < 0.95 && Array.from({ length: 9 }, (_, k) => <path key={k} d={`M ${cx - l} ${surface + 14 + k * (total / 9)} q ${l / 2} ${Math.sin(a * 6 + k) * 16} ${l} 0 t ${l} 0`} fill="none" stroke="#fff" strokeWidth="3" opacity={0.6 * (1 - fondu)}/>)}</>}
            {gouttes}
            {liquides.length > 0 && trouble < 0.1 && <ellipse cx={cx} cy={surface} rx={l} ry="5" fill="#fff" opacity="0.55"/>}
            {cols.filter(d => !solubleMel(d)).map((d, j) => Array.from({ length: 12 }, (_, k) => <circle key={d + k} cx={cx - 30 + h(k + j * 20) * 60} cy={surface + (bas - 14 - h(k + 40) * 14 - surface) * arrive(d)} r="3.5" fill={DYE[d]}/>))}
          </g>
          <path d={chemin} fill="none" stroke="#0f172a" strokeWidth="4"/>
          <path d={`M ${cx - l - 7} ${haut} H ${cx - l + 7} M ${cx + l - 7} ${haut} H ${cx + l + 7}`} stroke="#0f172a" strokeWidth="4" strokeLinecap="round"/>
          <path d={`M ${cx - l + 13} ${haut + 18} V ${bas - l}`} stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.6"/>
          <rect x={cx - l - 8} y={haut} width={2 * l + 16} height={bas - haut + 6} fill="transparent" {...gestes('tube')}/>
        </g>
        {enVerse && <path d={`M ${cx + 9} 61 Q ${cx} 70 ${cx} 100 L ${cx} ${Math.max(100, surface)}`} fill="none" stroke={TEINTE[ev.neuf]} strokeWidth="9" strokeLinecap="round"/>}
        {enGoutte && [0, 1, 2].map(k => { const p = (a - 0.15 - k * 0.22) / 0.5; return p > 0 && p < 1 && <circle key={k} cx={cx} cy={48 + p * p * (Math.max(90, surface) - 48)} r="7" fill={DYE[ev.neuf]}/>; })}
        {couches.map(etiquette)}
        {['eau', 'huile', 'alcool'].map(flacon)}
        {['bleu', 'rouge'].map(fiole)}
      </svg>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8, alignItems: 'center' }}>
        <button type="button" onClick={secouer} style={{ ...styleBouton(true, '#4338ca'), minHeight: 42 }}><Pic n="refresh"/>Secouer le tube</button>
        <button type="button" onClick={vider} style={{ ...stylePetitBouton(false), minHeight: 42 }}>Vider le tube</button>
      </div>
      <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14.5, lineHeight: 1.5, color: aide ? '#b91c1c' : KIT.txt, fontWeight: 700 }}>{aide || phrase}</div>
      {!aide && couleurs.map(c => <div key={c.d} style={{ fontSize: 14, fontWeight: 700, color: DYE[c.d] }}>{c.texte}</div>)}
    </div>);
}
