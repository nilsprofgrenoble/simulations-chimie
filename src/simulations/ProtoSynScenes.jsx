// Scènes de la simulation 458 « Protocole de synthèse : montages, sécurité et rendement » :
//  • MontageScene : un montage construit pièce par pièce (moteur des montages : montageExo.js, mêmes pièces que les exercices de montage),
//    légendé, et qu’on fait fonctionner (ébullition, vapeurs, reflux, eau qui circule, Dean-Stark qui se remplit, distillat, ajout goutte à goutte) ;
//  • ProtocoleScene : les six temps d’une synthèse d’aspirine ; tout objet dessiné est légendé ;
//  • schémas des cartes « À retenir ».
import { useMemo, useId } from "react";
import { KIT } from "../commun";
import { pieceSvg, pinceSvg, boitePiece, estTuyau, BANC, ciblesLegende, disposerLegendes, NOMS, local, ancres } from "./montageExo.js";
import { PicSvg } from "./EtiquetteSchemas";
import * as M from "./protoSynModele";
const INK = '#0f172a', GRIS = '#475569', BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VERRE = '#64748b', VIOLET = '#7c3aed';
const halo = { paintOrder: 'stroke', stroke: 'white', strokeWidth: 4, strokeLinejoin: 'round' };
const Tx = ({ x, y, children, s = 15, c = INK, a = 'middle', w = 700, h = true }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} style={h ? halo : undefined}>{children}</text>;
const cadre = { width: '100%', height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0' };
const carteSvg = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '4px auto' };
const Titre = ({ titre }) => titre ? <div style={{ fontSize: 14.5, fontWeight: 700, color: KIT.txt, margin: '0 4px 6px 8px' }}>{titre}</div> : null;
const nb = M.nbf, NB = M.NB;
// légende : texte relié à l’objet par un trait fin
const Leg = ({ x, y, px, py, t, s = 14, a = 'start', c = INK }) => <g>
  <line x1={px} y1={py} x2={x + (a === 'start' ? -4 : a === 'end' ? 4 : 0)} y2={y - s * 0.35} stroke={GRIS} strokeWidth="1.2"/>
  <circle cx={px} cy={py} r="2.6" fill={GRIS}/>
  <Tx x={x} y={y} s={s} a={a} c={c} w={650}>{t}</Tx></g>;

// ---------- montage construit pièce par pièce, qu’on fait fonctionner ----------
const NOM_LEG = { ...NOMS, eauBas: 'entrée d’eau froide', eauHaut: 'sortie d’eau', potence: 'pince et potence', ballon: 'ballon', tricol: 'ballon tricol', chauffeBallon: 'chauffe-ballon', elevateur: 'support élévateur',
  pierrePonce: 'pierre ponce', refrigerant: 'réfrigérant à eau', refrigerantBoules: 'réfrigérant à boules', ampouleCoulee: 'ampoule de coulée', deanStark: 'appareil de Dean-Stark', thermometre: 'thermomètre',
  bainGlace: 'bain eau-glace', tubeGarde: 'tube de garde', agitateur: 'agitateur magnétique', barreau: 'barreau aimanté', vigreux: 'colonne de Vigreux', coude: 'tête de distillation', erlenmeyer: 'erlenmeyer (distillat)', bouchon: 'bouchon',
  phaseBas: 'eau (plus dense)', phaseHaut: 'toluène' };
const SANS_LEG = new Set(['barreau', 'pierrePonce']);
const LIQ = { reflux: '#fde68a', coulee: '#bbf7d0', froid: '#e9d5ff', dean: '#fef3c7', distil: '#fbcfe8' };
const TEMP = { reflux: '≈ 130 °C', coulee: '≈ 65 °C', froid: '≈ 2 °C', simple: '81 °C', fract: '81 °C' };
// pièce redessinée pendant le fonctionnement (niveaux de liquide)
function enMarche(p, anim, t, cle) {
  const q = { ...p };
  if ((p.v === 'ballon' || p.v === 'tricol') && anim) { q.r = LIQ[anim] || '#fde68a'; q.n = anim === 'distil' ? Math.max(0.12, 0.42 - 0.26 * t) : (p.n ?? 0.4); }
  if (p.v === 'erlenmeyer' && anim === 'distil') { q.r = cle === 'fract' && t > 0.75 ? '#e0e7ff' : '#e0f2fe'; q.n = 0.03 + 0.34 * t; }
  if (p.v === 'deanStark' && anim === 'dean') { const ne = 0.04 + 0.42 * t; q.r = '#7dd3fc'; q.n = ne; q.r2 = '#fef9c3'; q.n2 = Math.max(0.05, 0.94 - ne); }
  if (p.v === 'ampouleCoulee' && (anim === 'coulee' || anim === 'froid')) { q.r = '#fecaca'; q.n = Math.max(0.08, 0.62 - 0.5 * t); }
  if (p.v === 'bainGlace' && anim) { q.r = '#e0f2fe'; q.n = 0.7; }
  return q;
}
export function MontageScene({ cle, faites = null, marche = false, t = 0, etroit = false, titre, maxW = 560, legendes = true, label, sansZoom = false }) {
  const uid = useId().replace(/:/g, '');
  const plan = useMemo(() => M.planMontage(cle), [cle]);
  const anim = marche ? M.MONTAGES[cle].anim : null;
  const ici = faites === null ? plan.etapes.map(e => e.i) : faites;
  const pose = new Set(ici.map(i => i + 1));
  const tout = plan.ref;
  const l = tout.filter(p => pose.has(p.uid)).map(p => enMarche(p, anim, t, cle));
  const bs = tout.filter(p => !estTuyau(p)).map(boitePiece);
  const x0 = Math.min(...bs.map(b => b.x)), x1 = Math.max(...bs.map(b => b.x + b.w)), y0 = Math.min(...bs.map(b => b.y)) - 14;
  const num = legendes && etroit;   // au téléphone : pastilles numérotées sur le schéma, légende en dessous
  const marge = legendes && !num ? 200 : 40, s = etroit ? 20 : 17;
  const cibles = legendes ? ciblesLegende(l).filter(c => !SANS_LEG.has(c.v)) : [];
  const vus = new Set(), poses = {};
  for (const c of cibles) { if (vus.has(c.v)) continue; vus.add(c.v); poses[c.v] = c.cle; }
  const milieu = (x0 + x1) / 2;
  const leg = disposerLegendes(poses, cibles, { xg: x0 - 22, xd: x1 + 22, milieu }).map(r => ({ ...r }));
  for (const k of [true, false]) { const g = leg.filter(r => r.gauche === k).sort((a, b) => a.y - b.y); for (let i = 1; i < g.length; i++) g[i].y = Math.max(g[i].y, g[i - 1].y + s * 1.45); }
  const yMax = Math.max(BANC + 16, ...leg.map(r => r.y + 8)), yMin = Math.min(y0 - 30, ...leg.map(r => r.y - s));
  const texteLeg = v => (v === 'phaseHaut' && cle === 'dean' ? 'toluène (retourne au ballon)' : NOM_LEG[v] || v);
  // marges calculées sur le montage complet en fonctionnement : le cadre ne bouge pas pendant la construction
  const legTout = useMemo(() => {
    const lt = tout.map(p => enMarche(p, M.MONTAGES[cle].anim, 0.5, cle)), ct = ciblesLegende(lt).filter(c => !SANS_LEG.has(c.v)), vu = new Set(), po = {};
    for (const c of ct) { if (vu.has(c.v)) continue; vu.add(c.v); po[c.v] = c.cle; }
    return disposerLegendes(po, ct, { xg: x0 - 22, xd: x1 + 22, milieu }).map(r => ({ gauche: r.gauche, v: ct.find(c => c.cle === r.cle).v }));
  }, [tout, cle, x0, x1, milieu]);
  const larg = gauche => Math.max(0, ...legTout.filter(r => r.gauche === gauche).map(r => texteLeg(r.v).length * s * 0.56 + 34));
  const mg = legendes && !num ? Math.max(marge * 0.5, larg(true)) : marge, md = legendes && !num ? Math.max(marge * 0.5, larg(false)) : marge;
  const vb = [x0 - mg, yMin - 8, x1 - x0 + mg + md, yMax - yMin + 30];
  if (num && vb[2] < vb[3] * 0.82) { const dw = vb[3] * 0.82 - vb[2]; vb[0] -= dw / 2; vb[2] += dw; }   // téléphone : pas de bandes vides de part et d’autre
  const tri = [...l].sort((a, b) => (a.v === 'potence' ? -1 : 0) - (b.v === 'potence' ? -1 : 0));
  const P = v => l.filter(p => p.v === v);
  // ----- ce qui bouge -----
  const effets = [];
  if (anim) {
    const recip = P('tricol')[0] || P('ballon')[0];
    if (recip && anim !== 'froid') {   // ébullition
      for (let i = 0; i < 6; i++) { const q = local(recip, 30 + i * 8, 86 - (i % 3) * 5); effets.push(<circle key={`bu${i}`} cx={q.x} cy={q.y} r={3.2} fill="#fff" stroke="#94a3b8" strokeWidth=".8" className="psy-bulle" style={{ animationDelay: `${(i * 0.37) % 1.8}s` }}/>); }
    }
    const refri = P('refrigerant')[0] || P('refrigerantBoules')[0];
    if (refri) {   // eau qui circule dans la gaine : de l’embout du bas à celui du haut
      const pts = ancres(refri).filter(a => a.k === 'eau'), bas = pts.reduce((m, x) => (x.y > m.y ? x : m)), haut = pts.reduce((m, x) => (x.y < m.y ? x : m));
      const a1 = local(refri, 34, 80), a2 = local(refri, 34, 20), b1 = local(refri, 66, 80), b2 = local(refri, 66, 20);
      effets.push(<path key="ge" d={`M ${bas.x} ${bas.y} L ${a1.x} ${a1.y} L ${a2.x} ${a2.y} M ${b1.x} ${b1.y} L ${b2.x} ${b2.y} L ${haut.x} ${haut.y}`} fill="none" stroke="#0284c7" strokeWidth="3" strokeDasharray="7 9" strokeLinecap="round" className="psy-eau"/>);
    }
    for (const tu of [...P('eauIn'), ...P('eauOut')]) {
      const d = tu.v === 'eauIn' ? `M ${tu.x2} ${tu.y2} Q ${tu.qx} ${tu.qy} ${tu.x1} ${tu.y1}` : `M ${tu.x1} ${tu.y1} Q ${tu.qx} ${tu.qy} ${tu.x2} ${tu.y2}`;
      effets.push(<path key={`t${tu.uid}`} d={d} fill="none" stroke="#0284c7" strokeWidth="3" strokeDasharray="7 9" strokeLinecap="round" className="psy-eau"/>);
    }
    if (refri && (anim === 'reflux' || anim === 'coulee' || anim === 'dean')) {   // vapeurs qui montent, anneau de condensation, gouttes qui retombent
      const v1 = local(refri, 50, 99), v2 = local(refri, 50, 48), an = local(refri, 50, 50);
      effets.push(<line key="vap" x1={v1.x} y1={v1.y} x2={v2.x} y2={v2.y} stroke="#fdba74" strokeWidth="9" strokeLinecap="round" opacity=".55" className="psy-vap"/>);
      effets.push(<ellipse key="ann" cx={an.x} cy={an.y} rx="7" ry="3" fill="#60a5fa" opacity=".8"/>);
      if (anim !== 'dean') for (let i = 0; i < 3; i++) effets.push(<circle key={`g${i}`} cx={an.x} cy={an.y + 6} r="3.3" fill="#38bdf8" className="psy-goutte" style={{ animationDelay: `${i * 0.6}s` }}/>);
    }
    if (anim === 'dean') {   // le condensat tombe dans le tube gradué
      const ds = P('deanStark')[0], rb = P('refrigerantBoules')[0];
      if (ds && rb) { const pt = local(rb, 50, 100); for (let i = 0; i < 3; i++) effets.push(<circle key={`dg${i}`} cx={pt.x} cy={pt.y + 6} r="3.3" fill={i === 1 ? '#7dd3fc' : '#fde68a'} stroke="#64748b" strokeWidth=".6" className="psy-goutte" style={{ animationDelay: `${i * 0.6}s` }}/>); }
    }
    if (anim === 'distil') {   // vapeurs dans la tête, gouttes de distillat
      const re = P('refrigerant')[0], er = P('erlenmeyer')[0];
      if (re && er) { const pt = local(re, 50, 100); for (let i = 0; i < 3; i++) effets.push(<circle key={`dd${i}`} cx={pt.x} cy={pt.y + 4} r="3.3" fill="#38bdf8" className="psy-goutte-l" style={{ animationDelay: `${i * 0.7}s` }}/>); }
      const co = P('coude')[0]; if (co) { const a = local(co, 30, 85), b = local(co, 30, 30); effets.push(<line key="vapc" x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#fdba74" strokeWidth="9" strokeLinecap="round" opacity=".5" className="psy-vap"/>); }
    }
    if (anim === 'coulee' || anim === 'froid') {
      const am = P('ampouleCoulee')[0]; if (am) { const pt = local(am, 50, 100); for (let i = 0; i < 2; i++) effets.push(<circle key={`ac${i}`} cx={pt.x} cy={pt.y + 4} r="3.3" fill="#f87171" className="psy-goutte" style={{ animationDelay: `${i * 0.9}s` }}/>); }
    }
    const th = P('thermometre')[0];
    if (th) { const q = local(th, 50, 2); const temp = anim === 'distil' ? (cle === 'fract' ? (t < 0.75 ? '81 °C' : `${Math.round(81 + Math.min(1, (t - 0.75) / 0.25) * 30)} °C`) : TEMP.simple) : TEMP[anim];
      effets.push(<g key="thv"><rect x={q.x + 10} y={q.y - 22} width={s * 4.4} height={s * 1.6} rx="6" fill="#0f172a"/><Tx x={q.x + 10 + s * 2.2} y={q.y - 22 + s * 1.15} s={s} c="#4ade80" h={false}>{temp}</Tx></g>); }
  }
  const aria = label || `${M.MONTAGES[cle].nom} : ${ici.length ? [...new Set(l.map(p => NOM_LEG[p.v] || p.v))].join(', ') : 'paillasse vide'}${marche ? ', en fonctionnement' : ''}`;
  return (<div><Titre titre={titre}/>
    <svg viewBox={vb.join(' ')} className={sansZoom ? 'sans-zoom' : undefined} style={{ ...cadre, maxWidth: maxW, maxHeight: etroit ? '48vh' : 620 }} role="img" aria-label={aria}>
      <rect x={vb[0]} y={BANC} width={vb[2]} height={vb[1] + vb[3] - BANC} fill="#c08a55"/>
      <rect x={vb[0]} y={BANC} width={vb[2]} height="6" fill="#d9a06b"/>
      {tri.map((p, i) => <g key={p.uid} dangerouslySetInnerHTML={{ __html: pieceSvg(p, `${uid}${p.uid}${i}`) }}/>)}
      {l.filter(p => p.v === 'potence').map((p, i) => <g key={`c${p.uid}`} dangerouslySetInnerHTML={{ __html: pinceSvg(p, `${uid}c${i}`) }}/>)}
      {effets}
      {!num && leg.map(r => { const v = cibles.find(c => c.cle === r.cle).v; return <Leg key={r.id} x={r.x} y={r.y} px={r.px} py={r.py} t={texteLeg(v)} s={s} a={r.gauche ? 'end' : 'start'}/>; })}
      {num && [...vus].map((v, k) => { const c = cibles.find(x => x.cle === poses[v]); return <g key={v}><circle cx={c.x} cy={c.y} r={s * 0.78} fill="#c2410c" stroke="#fff" strokeWidth="2.5"/><text x={c.x} y={c.y + s * 0.36} textAnchor="middle" fontSize={s} fontWeight="800" fill="#fff">{k + 1}</text></g>; })}
      {!ici.length && <><Tx x={milieu} y={BANC - 150} s={s * 0.95} c={GRIS} w={600}>paillasse vide</Tx><Tx x={milieu} y={BANC - 150 + s * 1.3} s={s * 0.8} c={GRIS} w={600}>touchez une pièce</Tx><Tx x={milieu} y={BANC - 150 + s * 2.5} s={s * 0.8} c={GRIS} w={600}>du matériel</Tx></>}
    </svg>
    {num && vus.size > 0 && <ol style={{ margin: '6px 0 0', paddingLeft: 26, fontSize: 14, lineHeight: 1.45, color: INK, columns: 2, columnGap: 18 }}>{[...vus].map(v => <li key={v}>{texteLeg(v)}</li>)}</ol>}</div>);
}

// ---------- éléments de la paillasse ----------
const Banc = ({ w = 700, y = 330 }) => <g><rect x="0" y={y} width={w} height="50" fill="#b97a45"/><rect x="0" y={y} width={w} height="6" fill="#d9a06b"/></g>;
function Ballon({ cx, cy, r = 38, niv = 0.45, coul = '#fde68a', col = 70, id }) {
  const yl = cy + r - 2 * r * niv;
  return (<g>
    <defs><clipPath id={id}><circle cx={cx} cy={cy} r={r - 2}/></clipPath></defs>
    <rect x={cx - r} y={yl} width={2 * r} height={2 * r} fill={coul} opacity=".85" clipPath={`url(#${id})`}/>
    <path d={`M ${cx - 9} ${cy - r - col} V ${cy - r + 4} A ${r} ${r} 0 1 0 ${cx + 9} ${cy - r + 4} V ${cy - r - col}`} fill="none" stroke={VERRE} strokeWidth="2.2"/>
  </g>);
}
const Flacon = ({ x, y, w = 50, h = 70, coul = '#f1f5f9', bouchon = '#334155', children }) => <g>
  <rect x={x - w / 2} y={y - h} width={w} height={h} rx="8" fill={coul} stroke={VERRE} strokeWidth="1.8"/>
  <rect x={x - w * 0.22} y={y - h - 14} width={w * 0.44} height="15" rx="3" fill={bouchon}/>{children}</g>;
function Cristaux({ x, y, w, h, n = 24, k = 1, coul = '#fff', seed = 3, grand = false }) {
  const out = []; let s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) {
    const cx = x + rnd() * w, cy = y + rnd() * h, a = rnd() * 180, t = (grand ? 9 : 5) + rnd() * (grand ? 7 : 3);
    if (i / n > k) continue;
    out.push(<rect key={i} x={cx - t / 2} y={cy - t / 4} width={t} height={t / 2} fill={coul} stroke="#94a3b8" strokeWidth=".8" transform={`rotate(${a} ${cx} ${cy})`}/>);
  }
  return <g>{out}</g>;
}

// ---------- les six temps du protocole ----------
export function ProtocoleScene({ etape = 0, choix = {}, etroit = false, titre, k = 1 }) {
  const uid = useId().replace(/:/g, '');
  const f = etroit ? 1.3 : 1, s = 14.5 * f;
  const a = M.atelier(choix);
  const desc = ['Sous la hotte : acide salicylique, anhydride éthanoïque (inflammable, corrosif) et acide sulfurique (corrosif), ballon de 100 mL.',
    'Chauffage à reflux au bain-marie à 60 °C : réfrigérant à eau, thermomètre dans le bain, agitateur chauffant.',
    'Refroidissement dans un bain eau-glace : l’aspirine cristallise dans l’eau glacée.',
    `Filtration sous vide sur Büchner ; rinçage à l’eau ${choix.rincage === 'tiede' ? 'tiède' : 'glacée'}.`,
    choix.recrist === 'sans' ? 'Recristallisation omise : le produit brut garde ses impuretés.' : `Recristallisation : dissolution à chaud dans ${choix.recrist === 'exces' ? 'beaucoup trop' : 'le minimum'} de solvant, puis cristallisation à froid ; les impuretés restent dissoutes.`,
    `Séchage, pesée (${nb(a.mPesee, 2)} g) et contrôles : banc Kofler, CCM.`][etape];
  return (<div><Titre titre={titre}/>
    <svg viewBox="0 0 700 380" className="sans-zoom" style={{ ...cadre, maxWidth: 560 }} role="img" aria-label={`Étape ${etape + 1} du protocole. ${desc}`}>
      <rect x="0" y="0" width="700" height="330" fill="#f8fafc"/>
      <Banc/>
      {etape === 0 && <g>
        <rect x="120" y="14" width="460" height="316" rx="6" fill="#eef6fb" stroke="#94a3b8" strokeWidth="2"/>
        <rect x="120" y="14" width="460" height="46" rx="6" fill="#cbd5e1" opacity=".7"/>
        <Tx x={350} y={44} s={s} c={BLEU}>hotte aspirante (vitre baissée)</Tx>
        <path d="M 330 100 q 10 -18 0 -30 M 370 100 q 10 -18 0 -30" stroke="#93c5fd" strokeWidth="2.5" fill="none" className="psy-aspire"/>
        <Ballon cx={350} cy={285} r={38} niv={0.35} coul="#fef3c7" col={55} id={`${uid}b0`}/>
        <rect x={322} y={318} width="56" height="12" rx="6" fill="#a16207"/>
        <Leg x={400} y={316} px={372} py={322} t="valet" s={s}/>
        <Leg x={400} y={208} px={362} py={276} t="ballon de 100 mL" s={s}/>
        <Flacon x={200} y={330} w={58} h={72} coul="#fff"><rect x={176} y={290} width="48" height="26" fill="#e2e8f0"/></Flacon>
        <Tx x={200} y={174} s={s * 0.95} w={650}>acide</Tx><Tx x={200} y={192} s={s * 0.95} w={650}>salicylique</Tx>
        <line x1={200} y1={198} x2={200} y2={240} stroke={GRIS} strokeWidth="1.2"/>
        <Flacon x={480} y={330} w={58} h={84} coul="#f8fafc"><PicSvg g="GHS02" x={455} y={262} s={30}/><PicSvg g="GHS05" x={480} y={262} s={30}/></Flacon>
        <Tx x={480} y={150} s={s * 0.95} w={650}>anhydride</Tx><Tx x={480} y={168} s={s * 0.95} w={650}>éthanoïque</Tx>
        <line x1={480} y1={174} x2={480} y2={228} stroke={GRIS} strokeWidth="1.2"/>
        <Flacon x={548} y={330} w={30} h={46} coul="#fff7ed" bouchon="#9a3412"><PicSvg g="GHS05" x={536} y={296} s={26}/></Flacon>
        <Tx x={548} y={250} s={s * 0.9} w={650}>H₂SO₄</Tx>
        <line x1={548} y1={256} x2={548} y2={268} stroke={GRIS} strokeWidth="1.2"/>
      </g>}
      {etape === 1 && <g>
        <rect x={150} y={60} width="10" height="270" fill="#64748b"/><rect x={120} y={322} width="70" height="8" fill="#475569"/>
        <rect x={160} y={196} width="190" height="8" rx="3" fill="#94a3b8"/>
        <rect x={262} y={290} width="176" height="40" rx="6" fill="#334155"/><rect x={276} y={300} width="58" height="20" rx="3" fill="#0f172a"/>
        <Tx x={305} y={315} s={13} c="#4ade80" h={false}>60 °C</Tx>
        <path d={`M 270 232 V 290 H 430 V 232`} fill="#bfdbfe" opacity=".6"/><path d={`M 270 232 V 290 H 430 V 232`} fill="none" stroke={VERRE} strokeWidth="2"/>
        <Ballon cx={350} cy={252} r={34} niv={0.45} coul="#fde68a" col={14} id={`${uid}b1`}/>
        <g className="psy-bulle-g">{[338, 352, 362].map((x, i) => <circle key={x} cx={x} cy={268} r="3" fill="#fff" className="psy-bulle" style={{ animationDelay: `${i * 0.6}s` }}/>)}</g>
        <rect x={339} y={70} width="22" height="134" rx="6" fill="#e0f2fe" stroke={VERRE} strokeWidth="2"/>
        <rect x={346} y={70} width="8" height="134" fill="#fff" stroke={VERRE} strokeWidth="1"/>
        {[0, 1, 2].map(i => <circle key={i} cx={350} cy={110} r="3" fill="#fbbf24" className="psy-goutte" style={{ animationDelay: `${i * 0.7}s` }}/>)}
        <path d="M 361 190 h 40" stroke="#38bdf8" strokeWidth="5" fill="none" className="psy-eau"/><path d="M 361 84 h 40" stroke="#38bdf8" strokeWidth="5" fill="none" className="psy-eau"/>
        <rect x={408} y={178} width="5" height="108" rx="2" fill="#fff" stroke={VERRE}/><rect x={409} y={230} width="3" height="54" fill={ROUGE}/>
        <Leg x={430} y={78} px={401} py={84} t="sortie d’eau" s={s}/>
        <Leg x={430} y={196} px={401} py={190} t="entrée d’eau" s={s}/>
        <Leg x={238} y={110} px={339} py={130} t="réfrigérant à eau" s={s} a="end"/>
        <Leg x={470} y={240} px={413} py={240} t="thermomètre" s={s}/>
        <Leg x={238} y={248} px={330} py={262} t="ballon : réactifs" s={s} a="end"/>
        <Leg x={470} y={272} px={428} py={280} t="bain-marie" s={s}/>
        <Leg x={238} y={300} px={276} py={306} t="agitateur chauffant" s={s} a="end"/>
        <Leg x={120} y={50} px={155} py={70} t="potence et pince" s={s} a="start"/>
      </g>}
      {etape === 2 && <g>
        <path d="M 230 250 V 326 H 470 V 250" fill="#e0f2fe"/><path d="M 230 250 V 326 H 470 V 250" fill="none" stroke={VERRE} strokeWidth="2"/>
        {[248, 292, 400, 440].map((x, i) => <rect key={x} x={x} y={262 + (i % 2) * 18} width="22" height="18" rx="3" fill="#f0f9ff" stroke="#7dd3fc"/>)}
        <path d="M 312 150 V 318 H 390 V 150" fill="#dbeafe" opacity=".9"/><path d="M 312 140 V 318 H 390 V 140" fill="none" stroke={VERRE} strokeWidth="2.2"/>
        <Cristaux x={318} y={196} w={66} h={116} n={36} k={k} seed={11}/>
        <Leg x={510} y={170} px={388} py={172} t="eau glacée" s={s}/>
        <Leg x={510} y={210} px={360} py={250} t="cristaux d’aspirine" s={s}/>
        <Leg x={510} y={300} px={460} py={300} t="bain eau-glace" s={s}/>
        <Leg x={200} y={300} px={258} py={290} t="glaçons" s={s} a="end"/>
        <Leg x={200} y={160} px={314} py={160} t="bécher" s={s} a="end"/>
      </g>}
      {etape === 3 && <g>
        <path d="M 300 330 L 316 214 H 384 L 400 330 Z" fill="#f1f5f9" opacity=".6"/><path d="M 300 330 L 316 214 H 384 L 400 330 Z" fill="none" stroke={VERRE} strokeWidth="2.2"/>
        <rect x={326} y={190} width="48" height="26" fill="none" stroke={VERRE} strokeWidth="2"/>
        <path d="M 384 232 H 440 V 252" fill="none" stroke="#7f1d1d" strokeWidth="5"/>
        <path d="M 306 300 L 394 300 L 400 330 L 300 330 Z" fill={choix.rincage === 'tiede' ? '#fef3c7' : '#e0f2fe'}/>
        <path d="M 288 122 H 412 L 402 176 H 298 Z" fill="#f8fafc" stroke={VERRE} strokeWidth="2.2"/><rect x={344} y={176} width="12" height="18" fill="#f8fafc" stroke={VERRE} strokeWidth="2"/>
        <rect x={300} y={158} width="100" height="14" fill="#fff" stroke="#cbd5e1"/>
        <Cristaux x={302} y={146} w={96} h={12} n={30} k={k} seed={5}/>
        <path d="M 488 70 V 52 Q 488 40 470 40 L 432 52" fill="none" stroke={VERRE} strokeWidth="3"/>
        <path d="M 470 70 h 36 q 8 0 8 10 v 40 q 0 12 -12 12 h -28 q -12 0 -12 -12 v -40 q 0 -10 8 -10 z" fill={choix.rincage === 'tiede' ? '#fed7aa' : '#bae6fd'} stroke={VERRE} strokeWidth="1.8"/>
        <rect x={478} y={62} width="20" height="10" rx="2" fill="#334155"/>
        <path d="M 430 54 q -8 14 -22 40" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="3 4"/>
        <Leg x={440} y={30} px={478} py={74} t={choix.rincage === 'tiede' ? 'pissette : eau tiède' : 'pissette : eau glacée'} s={s} a="end" c={choix.rincage === 'tiede' ? ROUGE : INK}/>
        <Leg x={180} y={140} px={300} py={150} t="Büchner et filtre" s={s} a="end"/>
        <Leg x={180} y={176} px={330} py={154} t="cristaux" s={s} a="end"/>
        <Leg x={180} y={270} px={318} py={262} t="fiole à vide" s={s} a="end"/>
        <Leg x={180} y={312} px={330} py={318} t="filtrat" s={s} a="end"/>
        <Leg x={470} y={276} px={440} py={252} t="vers la trompe à eau" s={s}/>
      </g>}
      {etape === 4 && <g>
        {[[200, 'à chaud : tout est dissous', false], [500, choix.recrist === 'sans' ? 'pas de recristallisation' : 'à froid : cristaux purs', true]].map(([x, t, froid]) => {
          const ex = choix.recrist === 'exces', sans = choix.recrist === 'sans';
          return (<g key={x}>
            <path d={`M ${x - 70} 326 L ${x - 24} ${ex ? 150 : 170} V 120 M ${x + 70} 326 L ${x + 24} ${ex ? 150 : 170} V 120 M ${x - 70} 326 H ${x + 70}`} fill="none" stroke={VERRE} strokeWidth="2.2"/>
            <path d={`M ${x - 66} 322 L ${x - (ex ? 40 : 48)} ${ex ? 220 : 266} H ${x + (ex ? 40 : 48)} L ${x + 66} 322 Z`} fill={froid ? '#e0f2fe' : '#fde68a'} opacity=".8"/>
            {!sans && [0, 1, 2, 3, 4].map(i => <circle key={i} cx={x - 36 + i * 18} cy={ex ? 260 + (i % 2) * 30 : 290 + (i % 2) * 14} r="3.5" fill={ORANGE}/>)}
            {froid && !sans && <Cristaux x={x - 54} y={304} w={108} h={16} n={ex ? 8 : 26} k={k} grand seed={21}/>}
            {froid && sans && <Cristaux x={x - 54} y={300} w={108} h={20} n={30} k={1} seed={21} coul="#fef9c3"/>}
            {!froid && <rect x={x - 80} y={326} width="160" height="4" fill="#ef4444"/>}
            <Tx x={x} y={100} s={s} c={froid ? BLEU : ORANGE}>{t}</Tx>
          </g>);
        })}
        {choix.recrist !== 'sans' && <Leg x={370} y={214} px={500 - 36} py={choix.recrist === 'exces' ? 260 : 290} t="impuretés dissoutes" s={s} a="end" c={ORANGE}/>}
        <Leg x={300} y={260} px={250} py={300} t="solvant eau-éthanol" s={s} a="start"/>
        <Leg x={600} y={290} px={556} py={312} t={choix.recrist === 'sans' ? 'produit brut' : 'cristaux'} s={s} a="start"/>
        <Tx x={200} y={352} s={s * 0.9} c="#fff" w={600} h={false}>plaque chauffante</Tx><Tx x={500} y={352} s={s * 0.9} c="#fff" w={600} h={false}>refroidissement lent</Tx>
      </g>}
      {etape === 5 && <g>
        <rect x={40} y={270} width="150" height="60" rx="6" fill="#e2e8f0" stroke={VERRE}/><rect x={64} y={300} width="102" height="22" rx="3" fill="#0f172a"/>
        <Tx x={115} y={316} s={15} c="#4ade80" h={false}>{nb(a.mPesee, 2)} g</Tx>
        <ellipse cx={115} cy={268} rx="46" ry="7" fill="#f1f5f9" stroke={VERRE}/><Cristaux x={84} y={256} w={62} h={10} n={16} seed={4} coul={a.pur ? '#fff' : '#fef9c3'}/>
        <Tx x={115} y={236} s={s} w={650}>balance</Tx>
        <defs><linearGradient id={`${uid}kof`} x1="0" x2="1"><stop offset="0" stopColor="#bfdbfe"/><stop offset="1" stopColor="#fca5a5"/></linearGradient></defs>
        <rect x={230} y={276} width="250" height="28" rx="4" fill={`url(#${uid}kof)`} stroke={VERRE}/>
        {[50, 100, 150, 200, 250].map((t, i) => <g key={t}><line x1={240 + i * 57.5} x2={240 + i * 57.5} y1={304} y2={312} stroke={INK}/><Tx x={240 + i * 57.5} y={326} s={13} w={600}>{t}</Tx></g>)}
        {(() => { const tf = a.pur ? 135 : 124, xx = 240 + (tf - 50) / 200 * 230; return <g><path d={`M ${xx} 270 l -7 -14 h 14 z`} fill={ORANGE}/><Tx x={xx} y={250} s={s} c={ORANGE}>{a.tf}</Tx></g>; })()}
        <Tx x={355} y={350} s={s * 0.95} c="#fff" w={600} h={false}>banc Kofler (°C)</Tx>
        <rect x={540} y={150} width="110" height="170" rx="3" fill="#fff" stroke={VERRE} strokeWidth="1.5"/>
        <line x1={548} y1={300} x2={642} y2={300} stroke={GRIS} strokeDasharray="4 3"/><line x1={548} y1={170} x2={642} y2={170} stroke={GRIS}/>
        {[['P', 566], ['A', 595], ['S', 624]].map(([l, x]) => <Tx key={l} x={x} y={318} s={13}>{l}</Tx>)}
        <ellipse cx={566} cy={222} rx="7" ry="5" fill={VIOLET}/><ellipse cx={595} cy={222} rx="7" ry="5" fill={VIOLET}/><ellipse cx={624} cy={196} rx="7" ry="5" fill={VIOLET}/>
        {!a.pur && <ellipse cx={566} cy={196} rx="7" ry="5" fill={VIOLET}/>}
        <Tx x={595} y={140} s={s} w={650}>plaque de CCM</Tx>
        <Tx x={690} y={350} s={12.5 * f} c="#fff" w={600} h={false} a="end">P : produit ; A : aspirine</Tx>
        <Tx x={690} y={370} s={12.5 * f} c="#fff" w={600} h={false} a="end">S : acide salicylique</Tx>
      </g>}
    </svg></div>);
}

// ---------- schémas des cartes ----------
export function SvgEtapesCarte() {
  const L = [['transformation', 'réactifs → produit'], ['séparation', 'isoler le produit brut'], ['purification', 'éliminer les impuretés'], ['identification', 'contrôler (Tf, CCM, IR)']];
  return (<svg viewBox="0 0 300 220" style={carteSvg} role="img" aria-label="Les quatre étapes d’un protocole de synthèse : transformation, séparation, purification, identification et contrôle de pureté">
    {L.map(([k, t], i) => { const y = 12 + i * 52; return <g key={k}><rect x="20" y={y} width="260" height="40" rx="10" fill="#fff" stroke={M.COUL_NATURE[k]} strokeWidth="2.2"/>
      <Tx x={150} y={y + 18} s={14.5} c={M.COUL_NATURE[k]}>{i + 1}. {M.NATURES[k].replace(' et contrôle de pureté', '').replace(' (isolement)', '')}</Tx><Tx x={150} y={y + 34} s={12.5} c={GRIS} w={600}>{t}</Tx>
      {i < 3 && <path d={`M 150 ${y + 41} v 9 l -5 -5 m 5 5 l 5 -5`} stroke={GRIS} strokeWidth="2" fill="none"/>}</g>; })}
  </svg>);
}
export function SvgMontagesCarte() {
  const L = [['reflux', 'reflux', 'chauffer sans perte'], ['dean', 'Dean-Stark', 'retirer l’eau'], ['simple', 'distillation', 'séparer des liquides']];
  return (<div role="img" aria-label="Trois montages : chauffage à reflux (réfrigérant vertical : chauffer longtemps sans perte), Dean-Stark (l’eau formée est retenue dans le tube gradué), distillation (le distillat est recueilli dans l’erlenmeyer)"
    style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '2px 4px', maxWidth: 320, margin: '4px auto', alignItems: 'end' }}>
    {L.map(([k]) => <div key={k} style={{ height: 150, display: 'flex', alignItems: 'flex-end' }}><div style={{ width: '100%', maxHeight: 150 }}><MontageScene cle={k} legendes={false} maxW={k === 'simple' ? 104 : 74} label={`Montage : ${k}`}/></div></div>)}
    {L.map(([k, n, b]) => <div key={`t${k}`} style={{ textAlign: 'center', alignSelf: 'start' }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: INK, lineHeight: 1.2 }}>{n}</div>
      <div style={{ fontSize: 12, color: GRIS, lineHeight: 1.2 }}>{b}</div></div>)}
  </div>);
}
// ---------- CCM de suivi : référence S (acide salicylique), prélèvements à 5, 15, 25 min, référence A (aspirine) ----------
export function CcmSuivi({ etroit = false, titre }) {
  const s = etroit ? 17 : 14.5, yD = 236, yF = 58, rf = r => yD - r * (yD - yF);
  const lanes = [['S', [['S', 1]]], ['5 min', [['A', 0.45], ['S', 1]]], ['15 min', [['A', 0.85], ['S', 0.45]]], ['25 min', [['A', 1]]], ['A', [['A', 1]]]];
  const RF = { S: 0.66, A: 0.4 };
  return (<div><Titre titre={titre}/>
    <svg viewBox="-24 0 524 318" style={{ ...cadre, maxWidth: 520 }} role="img" aria-label="Plaque de CCM : référence S (acide salicylique), prélèvements du milieu à 5, 15 et 25 minutes, référence A (aspirine). La tache de l’acide salicylique pâlit puis disparaît du milieu réactionnel.">
      <rect x="90" y="30" width="290" height="226" rx="4" fill="#f8fafc" stroke={VERRE} strokeWidth="2"/>
      <line x1="90" x2="380" y1={yF} y2={yF} stroke={BLEU} strokeWidth="1.6" strokeDasharray="6 4"/>
      <line x1="90" x2="380" y1={yD} y2={yD} stroke={GRIS} strokeWidth="1.4"/>
      {lanes.map(([n, taches], i) => { const x = 120 + i * 57.5; return <g key={n}>
        <circle cx={x} cy={yD} r="2.5" fill={GRIS}/>
        {taches.map(([k, o]) => <ellipse key={k} cx={x} cy={rf(RF[k])} rx="12" ry="7" fill={k === 'S' ? '#7c3aed' : '#0f766e'} opacity={0.2 + 0.75 * o}/>)}
        <Tx x={x} y={278} s={s} w={650}>{n}</Tx></g>; })}
      <Leg x={392} y={yF - 14} px={370} py={yF} t="front" s={s} a="start" c={BLEU}/>
      <Leg x={392} y={yF + 8} px={370} py={yF} t="de l’éluant" s={s} a="start" c={BLEU}/>
      <Leg x={392} y={yD - 4} px={370} py={yD} t="ligne de" s={s} a="start"/>
      <Tx x={392} y={yD + 14} s={s} a="start" w={650}>dépôt</Tx>
      <Leg x={78} y={rf(RF.S) + 5} px={108} py={rf(RF.S)} t="acide" s={s} a="end" c="#6d28d9"/>
      <Tx x={78} y={rf(RF.S) + 5 + s * 1.15} s={s} a="end" c="#6d28d9" w={650}>salicylique</Tx>
      <Leg x={78} y={rf(RF.A) + 5} px={108} py={rf(RF.A)} t="aspirine" s={s} a="end" c="#0f766e"/>
      <Tx x={235} y={306} s={s * 0.9} c={GRIS} w={600}>S, A : références ; 5, 15, 25 min : milieu réactionnel</Tx>
    </svg></div>);
}
export function SvgSecuCarte() {
  return (<svg viewBox="0 0 300 200" style={carteSvg} role="img" aria-label="Sécurité : pictogrammes inflammable et corrosif de l’anhydride éthanoïque ; travailler sous la hotte, avec blouse, gants et lunettes, sans flamme ; verser l’acide concentré en dernier, goutte à goutte">
    <PicSvg g="GHS02" x={24} y={20} s={70}/><PicSvg g="GHS05" x={96} y={20} s={70}/>
    <Tx x={56} y={98} s={12.5} w={600}>inflammable</Tx><Tx x={128} y={98} s={12.5} w={600}>corrosif</Tx>
    <rect x="182" y="20" width="100" height="72" rx="6" fill="#eef6fb" stroke="#94a3b8" strokeWidth="2"/><rect x="182" y="20" width="100" height="18" rx="6" fill="#cbd5e1"/>
    <Tx x={232} y={66} s={13} c={BLEU}>hotte</Tx>
    <Tx x={150} y={130} s={13.5}>blouse, gants, lunettes</Tx>
    <Tx x={150} y={154} s={13.5}>pas de flamme près des vapeurs</Tx>
    <Tx x={150} y={178} s={13.5}>acide concentré : en dernier, goutte à goutte</Tx>
  </svg>);
}
export function SvgRendementCarte() {
  return (<svg viewBox="0 0 300 150" style={carteSvg} role="img" aria-label="Rendement : la masse de produit pur et sec obtenue est comparée à la masse maximale, calculée à partir du réactif limitant">
    <rect x="30" y="20" width="54" height="110" fill="#e2e8f0" stroke={VERRE}/><rect x="30" y="50" width="54" height="80" fill="#86efac" stroke={VERT}/>
    <Leg x={104} y={32} px={84} py={28} t="masse maximale" s={13}/><Tx x={104} y={48} s={12} a="start" c={GRIS} w={600}>(fixée par le réactif limitant)</Tx>
    <Leg x={104} y={84} px={84} py={84} t="masse obtenue, pure et sèche" s={13} c={VERT}/>
    <Tx x={104} y={122} s={12.5} c={ROUGE} a="start" w={650}>η &gt; 100 % : produit humide</Tx>
  </svg>);
}
export function SvgAugmenterCarte() {
  return (<svg viewBox="0 0 300 170" style={carteSvg} role="img" aria-label="Augmenter le rendement d’une transformation limitée : excès du réactif le moins cher, ou élimination d’un produit au fur et à mesure (eau retenue par le Dean-Stark)">
    <Tx x={150} y={32} s={14}>acide + alcool ⇌ ester + eau</Tx>
    <path d="M 70 52 v 30" stroke={VERT} strokeWidth="3"/><path d="M 62 74 l 8 10 l 8 -10" fill="none" stroke={VERT} strokeWidth="3"/>
    <Tx x={70} y={106} s={13} c={VERT}>excès</Tx><Tx x={70} y={124} s={12} c={GRIS} w={600}>du moins cher</Tx>
    <path d="M 236 82 v -30" stroke={BLEU} strokeWidth="3"/><path d="M 228 60 l 8 -10 l 8 10" fill="none" stroke={BLEU} strokeWidth="3"/>
    <Tx x={236} y={106} s={13} c={BLEU}>retirer l’eau</Tx><Tx x={236} y={124} s={12} c={GRIS} w={600}>(Dean-Stark)</Tx>
    <Tx x={150} y={156} s={12.5} w={650}>l’équilibre est déplacé vers l’ester</Tx>
  </svg>);
}
