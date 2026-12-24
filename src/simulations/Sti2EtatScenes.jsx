// Scènes, cartes et schémas d'exercices de la simulation 501 « Changer d’état » (terminale STI2D).
// Réutilisable : SceneMolecules (eau en solide, liquide, gaz, avec liaisons hydrogène), SceneDiagramme (P, T), SceneChauffe, SceneCalorimetre.
import { SVG, T, haut, ENCRE, GRIS, ORANGE, BLEU, ROUGE } from "./Sti2dPileCommun";
import * as M from "./sti2EtatModele";

const { NB, nbf } = M;
const W = 460;
const cadre = (H, etroit, fond = '#f8fafc') => ({ viewBox: `0 ${-haut(etroit)} ${W} ${H + haut(etroit)}`, style: { ...SVG, maxWidth: 560, background: fond } });

// Une molécule d’eau : O rouge, deux H blancs
const Eau = ({ x, y, a, i }) => { const h = d => [x + 17 * Math.cos((a + d) * Math.PI / 180), y + 17 * Math.sin((a + d) * Math.PI / 180)];
  return <g className="se-mol" style={{ animationDelay: `${-(i % 5) * 0.23}s` }}>{[-52, 52].map(d => { const [hx, hy] = h(d); return <circle key={d} cx={hx} cy={hy} r="7" fill="#fff" stroke="#475569" strokeWidth="2"/>; })}<circle cx={x} cy={y} r="13" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2"/></g>; };
const POS = {
  solide: [0, 1, 2].flatMap(j => [0, 1, 2, 3, 4].map(i => [92 + i * 66 + (j % 2) * 16, 58 + j * 58, 90])),
  liquide: [[80, 140, 20], [128, 108, 200], [145, 172, 100], [186, 130, 310], [214, 182, 40], [242, 122, 150], [262, 168, 260], [304, 140, 70], [322, 190, 330], [360, 128, 230], [100, 192, 280], [396, 170, 10], [190, 76, 120], [296, 82, 190], [368, 74, 300]],
  gaz: [[50, 46, 20], [150, 90, 200], [262, 40, 100], [398, 62, 310], [72, 150, 40], [214, 140, 150], [330, 108, 260], [420, 172, 70], [130, 196, 330], [288, 190, 230], [36, 205, 280], [386, 206, 10], [190, 48, 120], [350, 36, 190], [236, 210, 300]],
};
export function SceneMolecules({ etat = 'solide', cacheLiaisons, etroit }) {
  const H = 232, p = POS[etat];
  const liens = etat === 'gaz' ? [] : p.flatMap(([x, y], i) => p.slice(i + 1).filter(([u, v]) => Math.hypot(u - x, v - y) < (etat === 'solide' ? 70 : 60)).map(([u, v]) => [x, y, u, v]));
  const nom = { solide: 'glace', liquide: 'eau liquide', gaz: 'vapeur d’eau' }[etat];
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-molecules={etat} aria-label={`Molécules d’eau dans la ${nom}, liaisons hydrogène en pointillés.`}>
      <style>{'.se-mol{animation:se-v 1.1s ease-in-out infinite alternate}@keyframes se-v{from{transform:translate(-1.5px,1px)}to{transform:translate(1.5px,-1.5px)}}@media (prefers-reduced-motion:reduce){.se-mol{animation:none}}'}</style>
      {!cacheLiaisons && liens.map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke={BLEU} strokeWidth="3" strokeDasharray="6 5"/>)}
      {p.map(([x, y, a], i) => <Eau key={i} i={i} x={x} y={y} a={a}/>)}
      <T x={etroit ? 200 : 12} y={22} a={etroit ? 'middle' : 'start'} s={17}>{nom}</T>{!cacheLiaisons && etat !== 'gaz' && <T x={448} y={22} a="end" s={15} c={BLEU}>- - liaison hydrogène</T>}
    </svg>);
}

// Diagramme d’état de l’eau : température en abscisse, pression (échelle en puissances de 10) en ordonnée
const TMIN = -40, TMAX = 200, LMIN = -4, LMAX = 2;
const xT = t => 62 + (t - TMIN) / (TMAX - TMIN) * 384;
const yP = p => 222 - (Math.log10(p) - LMIN) / (LMAX - LMIN) * 200;
const courbe = (a, b) => Array.from({ length: 41 }, (_, i) => a + (b - a) * i / 40).map((t, i) => `${i ? 'L' : 'M'}${xT(t).toFixed(1)},${yP(M.pLimite(t)).toFixed(1)}`).join(' ');
export function SceneDiagramme({ t, p = 1, cacheEtat, onPoint, etroit }) {
  const H = 270, sansPoint = t == null, e = M.etat(t ?? 20, p), x = xT(t ?? 20), y = yP(p);
  const viser = ev => { if (!onPoint) return; const svg = ev.currentTarget, q = svg.createSVGPoint(); q.x = ev.clientX; q.y = ev.clientY; const r = q.matrixTransform(svg.getScreenCTM().inverse());
    onPoint(Math.round(Math.max(TMIN, Math.min(TMAX, TMIN + (r.x - 62) / 384 * (TMAX - TMIN)))), Math.max(LMIN, Math.min(LMAX, LMIN + (222 - r.y) / 200 * (LMAX - LMIN)))); };
  const props = cadre(H, etroit, '#fff');
  return (
    <svg {...props} style={{ ...props.style, touchAction: onPoint ? 'none' : undefined, cursor: onPoint ? 'crosshair' : undefined }} role="img" data-scene-diagramme="1" aria-label={sansPoint ? `Diagramme d’état de l’eau ; droite à la pression ${nbf(p, 5)} bar.` : `Diagramme d’état de l’eau ; point à ${nbf(t, 0)} degrés et ${nbf(p, 5)} bar.`}
      onPointerDown={ev => { if (onPoint) { ev.currentTarget.setPointerCapture(ev.pointerId); viser(ev); } }} onPointerMove={ev => { if (ev.buttons) viser(ev); }}>
      <rect x="62" y="22" width="384" height="200" fill="#e0f2fe" stroke="#334155" strokeWidth="2"/>
      <path d={`${courbe(-40, 0.01)} L${xT(0.01)},22 L62,22 Z`} fill="#c7d2fe"/>
      <path d={`M62,222 L62,${yP(M.pLimite(-40))} ${courbe(-40, 0.01).replace('M', 'L')} ${courbe(0.01, 200).replace('M', 'L')} L446,222 Z`} fill="#fef3c7"/>
      <path d={courbe(-40, 0.01)} fill="none" stroke="#1e293b" strokeWidth="3"/><path d={courbe(0.01, 200)} fill="none" stroke="#1e293b" strokeWidth="3"/>
      <line x1={xT(0.01)} y1={yP(M.P_TRIPLE)} x2={xT(0)} y2="22" stroke="#1e293b" strokeWidth="3"/>
      {[-40, 0, 100, 200].map(v => <g key={v}><line x1={xT(v)} x2={xT(v)} y1="222" y2="228" stroke={ENCRE} strokeWidth="2"/><T x={xT(v)} y={244} s={15}>{v}</T></g>)}
      {[0.0001, 0.01, 1, 100].map(v => <g key={v}><line x1="56" x2="62" y1={yP(v)} y2={yP(v)} stroke={ENCRE} strokeWidth="2"/><T x={52} y={yP(v) + 5} s={14} a="end">{nbf(v, 4)}</T></g>)}
      <T x={254} y={264} s={15} c={GRIS}>température (°C)</T><T x={etroit ? 100 : 6} y={14} a="start" s={15} c={GRIS}>pression (bar)</T>
      <T x={90} y={52} s={16}>solide</T><T x={290} y={52} s={16}>liquide</T><T x={320} y={196} s={16}>gaz</T>
      {sansPoint ? <line x1="62" x2="446" y1={y} y2={y} stroke={ORANGE} strokeWidth="3" strokeDasharray="9 6"/> : <circle cx={x} cy={y} r="9" fill={ORANGE} stroke="#fff" strokeWidth="3"/>}
      {!cacheEtat && <T x={x > 340 ? x - 14 : x + 14} y={y < 50 ? y + 22 : y - 10} a={x > 340 ? 'end' : 'start'} s={17} c={ROUGE}>{M.ETATS[e]}</T>}
    </svg>);
}

// Courbe de chauffage : température en fonction de l’énergie reçue
export function SceneChauffe({ m = 0.2, E = 0, etroit }) {
  const H = 262, tot = M.total(m), x = q => 60 + q / tot * 386, y = t => 212 - (t + 20) / 160 * 190, s = M.chauffe(m, E);
  const pts = M.paliers(m).reduce((l, q) => [...l, l[l.length - 1] + q], [0]).map(q => [q, M.chauffe(m, q).t]);
  pts[pts.length - 1][1] = 140;
  return (
    <svg {...cadre(H, etroit, '#fff')} role="img" data-scene-chauffe="1" aria-label={`Courbe de chauffage : ${nbf(E / 1000, 0)} kilojoules reçus, ${nbf(s.t, 0)} degrés, ${s.phase}.`}>
      <rect x="60" y="22" width="386" height="190" fill="#f8fafc" stroke="#94a3b8"/>
      {[-20, 0, 100].map(v => <g key={v}><line x1="60" x2="446" y1={y(v)} y2={y(v)} stroke="#cbd5e1" strokeDasharray="4 4"/><T x={52} y={y(v) + 5} a="end" s={15}>{v}</T></g>)}
      <polyline points={pts.map(([q, t]) => `${x(q)},${y(t)}`).join(' ')} fill="none" stroke="#94a3b8" strokeWidth="4"/>
      <polyline points={[...pts.filter(([q]) => q < E), [E, s.t]].map(([q, t]) => `${x(q)},${y(t)}`).join(' ')} fill="none" stroke={ORANGE} strokeWidth="5" strokeLinecap="round"/>
      <circle cx={x(E)} cy={y(s.t)} r="8" fill={ORANGE} stroke="#fff" strokeWidth="3"/>
      <T x={etroit ? 100 : 6} y={14} a="start" s={15} c={GRIS}>température (°C)</T><T x={253} y={234} s={15} c={GRIS}>énergie reçue →</T><T x={253} y={256} s={17} c={BLEU}>{s.phase}</T>
    </svg>);
}

// Calorimètre : de l’eau et des glaçons dans un récipient isolé
export function SceneCalorimetre({ me = 0.2, te = 40, mg = 0.04, verse, tf, etroit }) {
  const H = 250, cal = M.calorimetre(me, te, mg), t = tf ?? (verse ? cal.t : te), reste = mg - cal.fondue > 0.0005;
  return (
    <svg {...cadre(H, etroit)} role="img" data-scene-calorimetre="1" aria-label={`Calorimètre contenant de l’eau à ${nbf(t)} degrés.`}>
      <rect x="118" y="50" width="224" height="180" rx="14" fill="#cbd5e1" stroke="#334155" strokeWidth="3"/><rect x="134" y="50" width="192" height="164" rx="8" fill="#fff"/>
      <rect x="134" y="102" width="192" height="112" rx="8" fill="#bae6fd"/>
      {(verse ? (reste ? [[170, 116], [284, 114]] : []) : [[40, 96], [62, 120], [28, 128]]).map(([x, y]) => <rect key={x} x={x - 14} y={y - 14} width="28" height="28" rx="6" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3"/>)}
      <rect x="226" y="24" width="10" height="150" rx="5" fill="#fff" stroke="#334155" strokeWidth="2"/><circle cx="231" cy="174" r="9" fill={ROUGE}/>
      <T x={230} y={196} s={17}>eau : {nbf(me * 1000, 0)}{NB}g</T>
      <T x={402} y={96} s={15} c={GRIS}>thermomètre</T><T x={402} y={124} s={20} c={ORANGE}>{nbf(t)}{NB}°C</T>
      <T x={58} y={70} s={15} c={GRIS}>{verse ? '' : 'glaçons à 0 °C'}</T>{!verse && <T x={58} y={168} s={15}>{nbf(mg * 1000, 0)}{NB}g</T>}
      <T x={230} y={246} s={15} c={GRIS}>calorimètre : récipient isolé</T>
    </svg>);
}

// ══════════ Cartes « À retenir » ══════════
const CARTE = { width: '100%', maxWidth: 320, height: 'auto', display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = ({ x, y, s = 14, c = ENCRE, w = 800, children }) => <text x={x} y={y} textAnchor="middle" fontSize={s} fontWeight={w} fill={c}>{children}</text>;
export const CarteLiaisons = () => (
  <svg viewBox="0 0 300 96" role="img" style={CARTE} aria-label="Fondre ou vaporiser rompt des liaisons hydrogène et demande de l’énergie. Geler ou condenser en établit et en libère.">
    <C x={150} y={28} c={ORANGE}>solide → liquide → gaz</C><C x={150} y={52} w={600}>des liaisons H se rompent : on reçoit de l’énergie</C><C x={150} y={78} c={BLEU}>sens inverse : elles se forment</C></svg>);
export const CarteDiagramme = () => (
  <svg viewBox="0 0 300 112" role="img" style={CARTE} aria-label="Diagramme d’état : on place le point température et pression ; la zone donne l’état. Sur une courbe, deux états coexistent.">
    <C x={150} y={28} c={ORANGE}>placer le point (T ; p)</C><C x={150} y={54} w={600}>la zone donne l’état</C><C x={150} y={78} w={600}>sur une courbe : deux états ensemble</C><C x={150} y={102} c={BLEU}>p plus forte : l’eau bout plus chaud</C></svg>);
export const CarteBilan = () => (
  <svg viewBox="0 0 300 112" role="img" style={CARTE} aria-label="Changement de température : Q égale m fois c fois delta T. Changement d’état : Q égale m fois L, à température constante.">
    <C x={150} y={30} s={18} c={ORANGE}>Q = m × c × ΔT</C><C x={150} y={52} w={600}>la température change</C><C x={150} y={80} s={18} c={BLEU}>Q = m × L</C><C x={150} y={102} w={600}>changement d’état : température constante</C></svg>);

// ══════════ Schémas d'exercices ══════════
export function SchemaSti2Etat({ titre, vue, lignes = [], etat, t, p, m, E = 0, me, te, mg }) {
  const scene = vue === 'molecules' ? <SceneMolecules etat={etat} etroit/> : vue === 'diagramme' ? <SceneDiagramme t={t} p={p} cacheEtat etroit/>
    : vue === 'calorimetre' ? <SceneCalorimetre me={me} te={te} mg={mg} etroit/> : <SceneChauffe m={m} E={E} etroit/>;
  return (
    <figure style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>{scene}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: '#475569', lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: '#0f172a' }}>{titre}</strong>{lignes.map(x => <span key={x}> · {x}</span>)}</figcaption>
    </figure>);
}
