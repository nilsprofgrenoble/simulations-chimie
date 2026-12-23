import { useEffect, useMemo, useRef, useState } from "react";
import { KIT, styleBouton } from "../commun";
import { Pic } from "../Pictos";
import { coordSvg, useEtroit } from "./exploAnim";
import { preparer, etatA, directionsLibres, opaciteRompu, opaciteForme } from "./molVivanteModele";

// Scène des « molécules vivantes » : atomes en boules, réaction qu’on lance en tirant un réactif sur sa cible (ou avec le curseur d’avancement).
const U = 62; // pixels du viewBox pour une liaison C–C
const R_AT = { R: 0.46, H: 0.2, C: 0.3, O: 0.3, N: 0.3, Br: 0.36, I: 0.4, Cl: 0.34, Os: 0.42 };
const TEINTE = { R: ['#94a3b8', '#334155', '#fff'], H: ['#ffffff', '#cbd5e1', '#0f172a'], C: ['#94a3b8', '#334155', '#fff'], O: ['#fca5a5', '#dc2626', '#fff'], N: ['#93c5fd', '#1d4ed8', '#fff'],
  Os: ['#c4b5fd', '#6d28d9', '#fff'],
  Br: ['#e7b08a', '#9a3412', '#fff'], I: ['#d8b4fe', '#6b21a8', '#fff'], Cl: ['#bbf7d0', '#15803d', '#fff'] };
const ROUGE = '#dc2626', VERT = '#15803d', VIOLET = '#6d28d9', NOIR = '#0f172a', ORANGE = '#c2410c', BLEU = '#0369a1';
const deg = (dx, dy) => (Math.atan2(dy, dx) * 180) / Math.PI;
const sansMouvement = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function MolVivante({ def, aria, marquer = false, sites = false, fleches = false, manipulable = true, lecture = true, depart = 0, invite, temps, onChoisir }) {
  const racine = useRef(null), svg = useRef(null), etroit = useEtroit(racine, 520);
  const R = useMemo(() => preparer(def), [def]);
  const [tLocal, setT] = useState(depart), [joue, setJoue] = useState(false), [tire, setTire] = useState(null), [msg, setMsg] = useState(null);
  const t = Math.round((temps ?? tLocal) * 1000) / 1000; // temps imposé : la lecture est pilotée de l’extérieur
  const raf = useRef(0), prise = useRef(null);
  useEffect(() => {
    if (!joue) return undefined;
    let avant = performance.now();
    const pas = now => {
      const dt = Math.min((now - avant) / 1000, 0.05); avant = now;
      let fini = false;
      setT(x => { const y = x + dt / 3; if (y >= 1) { fini = true; return 1; } return y; });
      if (fini) setJoue(false); else raf.current = requestAnimationFrame(pas);
    };
    raf.current = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf.current);
  }, [joue]);
  const lancer = (de = 0) => { setTire(null); setMsg(null); if (sansMouvement()) { setT(1); return; } setT(de); setJoue(true); };

  const pos = etatA(R, t, def.poignees ? null : tire);
  if (def.poignees && tire) for (const id of tire.ids) pos[id] = { ...pos[id], x: pos[id].x + tire.dx, y: pos[id].y + tire.dy };
  // le cadre suit la largeur de tous les états : rien ne saute pendant la réaction
  const W = Math.max(R.largeur + 0.6, etroit ? 6 : 9) * U, H = Math.max(R.hauteur + 1.3, etroit ? 3.2 : 3.4) * U;
  const Y = y => H / 2 + 6 + (y - R.milieu) * U; // un peu plus bas que le centre : le titre est en haut
  const P = id => [W / 2 + pos[id].x * U, Y(pos[id].y)];
  const voisins = id => R.liens.filter(l => (t >= 0.5 ? l.o1 : l.o0) && (l.i === id || l.j === id)).map(l => (l.i === id ? l.j : l.i));
  const angles = id => voisins(id).map(j => deg(pos[j].x - pos[id].x, pos[j].y - pos[id].y));
  const change = R.liens.filter(l => l.o0 !== l.o1);

  const liaisons = R.liens.map(l => {
    const [x1, y1] = P(l.i), [x2, y2] = P(l.j), L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
    const commun = Math.min(l.o0, l.o1), traits = [];
    const trait = (ecart, couleur, op, tirets, k) => op > 0.02 && traits.push(<line key={k} x1={x1 + nx * ecart} y1={y1 + ny * ecart} x2={x2 + nx * ecart} y2={y2 + ny * ecart}
      stroke={couleur} strokeWidth={couleur === '#64748b' ? 6 : 7} strokeLinecap="round" strokeDasharray={tirets} opacity={op}/>);
    const places = n => (n === 2 ? [-5.5, 5.5] : n === 1 ? [0] : []);
    if (l.style && l.o0 === l.o1) {
      // liaison en perspective : coin plein vers l’avant, hachures vers l’arrière
      const ux = (x2 - x1) / L, uy = (y2 - y1) / L, a = R_AT[pos[l.i].el] * U - 3, b = L - R_AT[pos[l.j].el] * U + 3;
      const en = (d, e) => `${x1 + ux * d + nx * e},${y1 + uy * d + ny * e}`;
      return <g key={`${l.i}|${l.j}`}>{l.style === 'coin' ? <polygon points={`${en(a, 0.8)} ${en(b, 8.5)} ${en(b, -8.5)} ${en(a, -0.8)}`} fill="#475569"/>
        : [0, 1, 2, 3, 4].map(k => { const d = a + ((b - a) * (k + 0.5)) / 5, e = 2.5 + k * 1.5; return <path key={k} d={`M${en(d, e)}L${en(d, -e)}`} stroke="#475569" strokeWidth="3" strokeLinecap="round"/>; })}</g>;
    }
    if (l.o0 === l.o1) places(l.o0).forEach((e, k) => trait(e, '#64748b', 1, undefined, k));
    else {
      const rompu = l.o0 > l.o1, ordre = Math.max(l.o0, l.o1), op = rompu ? opaciteRompu(t) : opaciteForme(def.formeTard ? t - 0.4 : t); // formeTard : la liaison n’apparaît qu’une fois les atomes arrivés
      // ce qui reste (liaison simple d’une double) est gris ; la partie rompue rouge, la partie formée verte
      if (commun === 1) { trait(-5.5 * (rompu ? op : 1 - op), '#64748b', 1, undefined, 'c'); trait(5.5, marquer ? (rompu ? ROUGE : VERT) : '#64748b', op, rompu && marquer ? '9 8' : undefined, 'd'); }
      else places(ordre).forEach((e, k) => trait(e, marquer ? (rompu ? ROUGE : VERT) : '#64748b', op, rompu && marquer ? '9 8' : undefined, k));
    }
    return <g key={`${l.i}|${l.j}`}>{traits}</g>;
  });

  const atomes = R.ids.map(id => {
    const a = pos[id], [x, y] = P(id), r = R_AT[a.el] * U, occ = angles(id);
    const lpA = a.lp ? (a.lpA || directionsLibres(occ, a.lp)) : [];
    const qA = a.q ? (a.qA ?? directionsLibres([...occ, ...lpA], 1)[0]) : 0;
    return (
      <g key={id}>
        <circle cx={x} cy={y} r={r} fill={`url(#mv-${a.el})`} stroke="#0f172a" strokeOpacity="0.45" strokeWidth="1.2"/>
        <text x={x} y={y + (a.el === 'H' ? 4.8 : 6)} textAnchor="middle" fontSize={a.el === 'H' ? 14 : a.lab ? 15 : 18} fontWeight="800" fill={TEINTE[a.el][2]}>{a.lab || a.el}</text>
        {lpA.map((g, k) => { const c = Math.cos((g * Math.PI) / 180), s = Math.sin((g * Math.PI) / 180), cx = x + c * (r + 7), cy = y + s * (r + 7);
          return <line key={k} x1={cx + s * 7} y1={cy - c * 7} x2={cx - s * 7} y2={cy + c * 7} stroke={NOIR} strokeWidth="3" strokeLinecap="round"/>; })}
        {a.q !== 0 && (() => { const cx = x + Math.cos((qA * Math.PI) / 180) * (r + 11), cy = y + Math.sin((qA * Math.PI) / 180) * (r + 11);
          return <g><circle cx={cx} cy={cy} r="9.5" fill="#fff" stroke={a.q < 0 ? BLEU : ROUGE} strokeWidth="2.2"/>
            <path d={`M${cx - 4.5} ${cy}H${cx + 4.5}${a.q > 0 ? `M${cx} ${cy - 4.5}V${cy + 4.5}` : ''}`} stroke={a.q < 0 ? BLEU : ROUGE} strokeWidth="2.4" strokeLinecap="round"/></g>; })()}
      </g>);
  });

  // flèches courbes de doublet : de { lp: atome } ou { l: [i, j] } vers { at: atome } ou { l: [i, j] }
  const point = (e, vers) => {
    if (e.l) { const [x1, y1] = P(e.l[0]), [x2, y2] = P(e.l[1]); return [(x1 + x2) / 2, (y1 + y2) / 2]; }
    const id = e.lp || e.at, [x, y] = P(id), r = R_AT[pos[id].el] * U + (e.lp ? 10 : 5);
    if (!vers) return [x, y];
    const L = Math.hypot(vers[0] - x, vers[1] - y) || 1; return [x + ((vers[0] - x) / L) * r, y + ((vers[1] - y) / L) * r];
  };
  const arcs = fleches && t < 0.5 && (def.fleches || []).map((f, n) => {
    // la courbe est calculée de centre à centre, puis ses bouts sont reculés au bord des atomes en visant le point de contrôle
    const [ax, ay] = point(f.de), [bx, by] = point(f.a), L = Math.hypot(bx - ax, by - ay) || 1, dc = (f.dc ?? -0.6) * U * (f.souple ? Math.min(1, L / (3.6 * U)) : 1); // souple : le bombement se réduit quand les atomes se rapprochent
    const cx = (ax + bx) / 2 - ((by - ay) / L) * dc, cy = (ay + by) / 2 + ((bx - ax) / L) * dc, [x1, y1] = point(f.de, [cx, cy]), [x2, y2] = point(f.a, [cx, cy]);
    const E = Math.hypot(x2 - cx, y2 - cy) || 1, ux = (x2 - cx) / E, uy = (y2 - cy) / E;
    return <g key={n} opacity={t > 0.35 ? Math.max(0, (0.5 - t) / 0.15) : 1}>
      <path d={`M${x1} ${y1}Q${cx} ${cy} ${x2 - ux * 6} ${y2 - uy * 6}`} fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round"/>
      <path d={`M${x1} ${y1}Q${cx} ${cy} ${x2 - ux * 6} ${y2 - uy * 6}`} fill="none" stroke={VIOLET} strokeWidth="4.5" strokeLinecap="round"/>
      <polygon points={`${x2},${y2} ${x2 - ux * 15 - uy * 8},${y2 - uy * 15 + ux * 8} ${x2 - ux * 15 + uy * 8},${y2 - uy * 15 - ux * 8}`} fill={VIOLET}/></g>;
  });

  const badge = (x, y, s, c, k) => <g key={k}><rect x={x - 21} y={y - 12} width="42" height="24" rx="12" fill={c}/><text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">{s}</text></g>;
  const marques = sites && t === 0 && !tire && (def.sites || []).map(([id, signe], k) => {
    const [x, y] = P(id), g = directionsLibres([...angles(id), ...(pos[id].lp ? (pos[id].lpA || directionsLibres(angles(id), pos[id].lp)) : [])], 1)[0];
    const d = R_AT[pos[id].el] * U + 24;
    return badge(x + Math.cos((g * Math.PI) / 180) * d, y + Math.sin((g * Math.PI) / 180) * d, signe, signe === 'δ+' ? ORANGE : BLEU, k);
  });

  // ---------- manipulation : tirer le réactif mobile vers un atome ----------
  // poignées : ce qu’on peut saisir (le réactif mobile entier, ou les groupes désignés par def.poignees)
  const poignees = def.poignees || (R.decal ? [{ att: def.attaquant, ids: Object.keys(def.reactifs[def.mobile].atomes) }] : []);
  const mobile = manipulable && poignees.length > 0 && t === 0 && !joue;
  const bas = pg => ev => { if (!mobile) return; ev.preventDefault(); ev.currentTarget.setPointerCapture(ev.pointerId); const p = coordSvg(svg.current, ev); prise.current = { X: p.X, Y: p.Y, bouge: false, pg }; setMsg(null); };
  const bouge = ev => { const s = prise.current; if (!s) return; const p = coordSvg(svg.current, ev); if (Math.hypot(p.X - s.X, p.Y - s.Y) > 6) s.bouge = true; setTire({ dx: (p.X - s.X) / U, dy: (p.Y - s.Y) / U, ids: s.pg.ids, att: s.pg.att }); };
  const haut = () => {
    const s = prise.current; if (!s) return; prise.current = null;
    if (!s.bouge || !tire) { setTire(null); setMsg({ ok: null, texte: 'Faites glisser ce réactif jusqu’à l’atome qu’il doit attaquer.' }); return; }
    const att = R.A.pos[tire.att], x = att.x + tire.dx, y = att.y + tire.dy;
    if (def.viser) { // zone de dépôt propre à la réaction : { id } si le dépôt convient, { msg } sinon
      const v = def.viser(x, y, tire.att) || {};
      setTire(null);
      if (v.id) onChoisir(v.id, v); else setMsg({ ok: v.msg ? false : null, texte: v.msg || def.nonDefaut });
      return;
    }
    let best = null, d = 1.15;
    for (const id of R.ids) { if (s.pg.ids.includes(id)) continue; const dd = Math.hypot(R.A.pos[id].x - x, R.A.pos[id].y - y); if (dd < d) { d = dd; best = id; } }
    if (best && (best === def.cible || (def.ciblesOk || []).includes(best))) { if (onChoisir) { setTire(null); onChoisir(best); } else { lancer(0); setMsg({ ok: true, texte: def.ok }); } }
    else { setTire(null); setMsg(best ? { ok: false, texte: def.non?.[best] || def.non?.[R.A.pos[best].el] || def.nonDefaut } : { ok: null, texte: 'Lâchez le réactif sur un atome de l’autre molécule.' }); }
  };
  const halo = mobile && !tire && poignees.map(({ att }) => { const [x, y] = P(att); return <circle key={att} className="xa-pulse" cx={x} cy={y} r={R_AT[pos[att].el] * U + 13} fill="none" stroke={VIOLET} strokeWidth="3" strokeDasharray="6 6"/>; });

  const plus = t === 0 && !tire ? R.A.plus : t >= 1 ? R.B.plus : [];
  const noms = def.sansNoms ? null : t === 0 && !tire ? def.reactifs : t >= 1 ? def.produits : null, centres = t >= 1 ? R.B.centres : R.A.centres;
  const etiquette = def.etapes ? def.etapes[t === 0 ? 0 : t >= 1 ? 2 : 1] : def.sep ? 'Deux espèces à comparer' : t === 0 ? (lecture ? 'Réactifs' : '') : t >= 1 ? 'Produits' : t < 0.45 ? 'Les réactifs se rencontrent' : 'Des liaisons changent';

  return (
    <div ref={racine} style={{ overflowAnchor: 'none' }}>
      <style>{`.mv-mob { cursor: grab; touch-action: none; } .mv-mob:active { cursor: grabbing; }
        @media (prefers-reduced-motion: no-preference) { .xa-pulse { animation: mv-p 1.6s ease-in-out infinite; transform-box: fill-box; transform-origin: center; } @keyframes mv-p { 50% { transform: scale(1.18); opacity: .35; } } }`}</style>
      <svg ref={svg} className={manipulable && (R.decal || def.poignees) ? 'sans-zoom' : undefined} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} style={{ display: 'block', width: '100%', maxWidth: Math.min(760, W), margin: '0 auto', background: 'linear-gradient(180deg,#f8fafc,#eef2ff)', borderRadius: 14, border: '1px solid #e2e8f0', userSelect: 'none', WebkitUserSelect: 'none' }}>
        <defs>{Object.entries(TEINTE).map(([el, [clair, fonce]]) => <radialGradient key={el} id={`mv-${el}`} cx="0.35" cy="0.3" r="0.75"><stop offset="0" stopColor={clair}/><stop offset="1" stopColor={fonce}/></radialGradient>)}</defs>
        <text x="14" y="26" fontSize="17" fontWeight="800" fill={KIT.txt2}>{etiquette}</text>
        {def.cat && <text x={W - 14} y="26" textAnchor="end" fontSize="16" fontWeight="700" fill={ORANGE}>{def.cat}</text>}
        {def.surface !== undefined && <g><rect x={W / 2 - 2.6 * U} y={Y(def.surface) - 11} width={5.2 * U} height="22" rx="7" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5"/>
          <text x={W / 2} y={Y(def.surface) + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#334155">palladium (Pd)</text></g>}
        {liaisons}
        {atomes}
        {plus.map(([x, y], i) => <text key={i} x={W / 2 + x * U} y={Y(y) + 10} textAnchor="middle" fontSize={def.sep ? 24 : 30} fontWeight="800" fill="#64748b">{def.sep || '+'}</text>)}
        {noms && !etroit && noms.length === centres.length && noms.map((m, i) => <text key={i} x={W / 2 + centres[i].x * U} y={H - 12} textAnchor="middle" fontSize="15" fontWeight="700" fill="#475569">{m.nom}</text>)}
        {(def.legendes || []).map(([id, texte, dy, couleur]) => { const [x, y] = P(id), l = texte.length * 8.4 + 18; return <g key={`lg-${texte}`}><rect x={x - l / 2} y={y + dy * U - 13} width={l} height="26" rx="13" fill="#fff" stroke={couleur} strokeWidth="2"/><text x={x} y={y + dy * U + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill={couleur}>{texte}</text></g>; })}
        {marques}{arcs}{halo}
        {mobile && poignees.flatMap(pg => pg.ids.map(id => { const [x, y] = P(id); return <circle key={id} className="mv-mob xa-poignee" data-mobile={id === pg.att ? pg.att : undefined} cx={x} cy={y} r={0.5 * U} fill="transparent" onPointerDown={bas(pg)} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={() => { prise.current = null; setTire(null); }}/>; }))}
      </svg>
      {noms && etroit && <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 700, color: KIT.txt2, marginTop: 3 }}>{noms.map(m => m.nom).join(` ${def.sep || '+'} `)}</div>}
      {lecture && <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginTop: 8 }}>
        <button type="button" onClick={() => (joue ? setJoue(false) : lancer(t >= 1 ? 0 : t))} style={{ ...styleBouton(true, VIOLET), minWidth: 132, minHeight: 42 }}>
          {joue ? <><Pic n="pause"/>Pause</> : t >= 1 ? <><Pic n="refresh"/>Rejouer</> : '▶ Réagir'}</button>
        <label style={{ flex: '1 1 160px', minWidth: 0 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: KIT.txt2 }}>Avancer ou reculer dans la réaction</span>
          <input type="range" min="0" max="100" value={Math.round(t * 100)} aria-label="Avancement de la réaction" onChange={e => { setJoue(false); setTire(null); setMsg(null); setT(Number(e.target.value) / 100); }} style={{ width: '100%', minHeight: 30 }}/>
        </label>
      </div>}
      {(lecture || (manipulable && poignees.length > 0)) && <div role="status" aria-live="polite" style={{ marginTop: 6, fontSize: 14, fontWeight: 700, lineHeight: 1.45, minHeight: 20, color: msg?.ok === false ? '#b91c1c' : msg?.ok ? VERT : KIT.txt2 }}>
        {msg ? msg.texte : mobile ? (invite || 'À vous : faites glisser le réactif entouré jusqu’à l’atome qu’il attaque.') : marquer && change.length && t === 0 ? 'En rouge (tirets) : ce qui va se rompre.' : marquer && change.length && t >= 1 ? 'En vert : ce qui vient de se former.' : ''}</div>}
    </div>);
}
