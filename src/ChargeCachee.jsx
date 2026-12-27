import { useMemo, useRef, useState } from 'react';
import { KIT, styleBouton, stylePetitBouton } from './commun';
import { CadreClasse, Barre } from './CadreClasse';
import { W, H, TOLERANCE, borner, force, dessinee, juger, reussi, poser, arrondir, coderReperes, decoderReperes, boiteAuHasard, bilanCharge, exemplesCharge } from './chargeModele';
import { paires } from './directModele';
import { useEnvoi } from './useEnvoi';
import { BoutonEnvoi } from './BoutonEnvoi';

// ====================================================
//  LA CHARGE CACHÉE : écran de l'élève et écran à projeter. Modèle et codage : chargeModele.js.
// ====================================================
const VERT = '#15803d', BLEU = '#0b4f94', ORANGE = '#c2410c', TR = '#40566d', PLUS = '#c02626', MOINS = '#1d4ed8', ASTRE = '#6b4f9e';
const couleur = (s, masse) => (masse ? ASTRE : s > 0 ? PLUS : MOINS);

const Fleche = ({ x, y, v: [a, b], c, l }) => {
  const n = Math.hypot(a, b); if (n < 3) return null;
  const u = a / n, w = b / n, X = x + a, Y = y + b, t = Math.min(4 + 2.2 * l, n * 0.6);
  return <><path d={`M${x} ${y}L${X - u * t} ${Y - w * t}`} stroke={c} strokeWidth={l}/><path d={`M${X} ${Y}L${X - u * t - w * t * 0.5} ${Y - w * t + u * t * 0.5}L${X - u * t + w * t * 0.5} ${Y - w * t - u * t * 0.5}z`} fill={c}/></>;
};
// s = 0 : sans signe (une masse)
const Charge = ({ x, y, s, r, c }) => <><circle cx={x} cy={y} r={r} fill={c} stroke="#fff" strokeWidth="2"/>{s !== 0 && <path d={`M${x - r * 0.5} ${y}h${r}${s > 0 ? `M${x} ${y - r * 0.5}v${r}` : ''}`} stroke="#fff" strokeWidth="3"/>}</>;
const Repere = ({ x, y, s, masse }) => <g><path d={`M${x} ${y}l-13-26a15 15 0 1 1 26 0z`} fill={couleur(s, masse)} stroke="#fff" strokeWidth="2"/>{masse ? <circle cx={x} cy={y - 33} r="5" fill="#fff"/> : <path d={`M${x - 6} ${y - 33}h12${s > 0 ? `M${x} ${y - 39}v12` : ''}`} stroke="#fff" strokeWidth="3"/>}</g>;
const ressort = (x, y, X, Y) => {
  const n = Math.hypot(X - x, Y - y); if (n < 4) return '';
  const u = (X - x) / n, v = (Y - y) / n;
  return `M${x} ${y}${Array.from({ length: 9 }, (_, i) => { const k = i % 2 ? -5 : 5, t = n * (i + 1) / 10; return `L${x + u * t - v * k} ${y + v * t + u * k}`; }).join('')}L${X} ${Y}`;
};
const Fond = () => <><rect width={W} height={H} rx="14" fill="#fff4e3"/><rect x="1.5" y="1.5" width={W - 3} height={H - 3} rx="13" fill="none" stroke="#d9b98a" strokeWidth="3"/></>;
const Solution = ({ charges, masse }) => charges.map(c => <g key={`${c.x}-${c.y}`}><circle cx={c.x} cy={c.y} r={TOLERANCE} fill="none" stroke={VERT} strokeWidth="2.5" strokeDasharray="6 5"/><Charge {...c} s={masse ? 0 : c.s} r={18} c={couleur(c.s, masse)}/></g>);
// Relevé complet (correction) : les flèches sur une grille régulière
const GRILLE = Array.from({ length: 63 }, (_, i) => [40 + (i % 9) * 50, 40 + Math.floor(i / 9) * 50]);
const Releve = ({ charges, points }) => points.map(([x, y]) => <Fleche key={`${x}-${y}`} x={x} y={y} v={dessinee(force(charges, x, y), 30)} c={BLEU} l={2.6}/>);

function Boite({ masse, charges, points, reperes, ouvert, outil, doigt, onExplorer, onPoser }) {
  const svg = useRef(null), tient = useRef(false);
  const lire = e => { const r = svg.current.getBoundingClientRect(); return [borner((e.clientX - r.left) / r.width * W, 8, W - 8), borner((e.clientY - r.top) / r.height * H, 8, H - 8)]; };
  const [x, y] = doigt, F = dessinee(force(charges, x, y), 46), bx = borner(x + F[0], 14, W - 14), by = borner(y + F[1], 14, H - 14), n = Math.hypot(...F);
  const lx = borner(bx + F[0] * 1.3 + (F[0] < 0 ? -24 : 14), 12, W - 26), ly = borner(by + F[1] * 1.3 + 6, 34, H - 10);
  const clavier = e => {
    if (ouvert) return;
    const d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (d) { e.preventDefault(); onExplorer([borner(x + d[0], 8, W - 8), borner(y + d[1], 8, H - 8)]); } else if (outil && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onPoser(doigt); }
  };
  return (
    <svg ref={svg} className="sans-zoom" viewBox={`0 0 ${W} ${H}`} role="application" tabIndex={ouvert ? -1 : 0} onKeyDown={clavier} data-boite
      aria-label={`${masse ? 'Zone de l’espace à explorer avec une masse d’essai. Flèches du clavier : déplacer la masse d’essai' : 'Boîte à explorer avec une charge d’essai positive. Flèches du clavier : déplacer la charge d’essai'}${outil ? ' ; Entrée : poser le repère à cet endroit' : ''}. ${n < 3 ? 'Force très faible ici.' : `Force vers ${Math.abs(F[0]) > Math.abs(F[1]) ? (F[0] > 0 ? 'la droite' : 'la gauche') : F[1] > 0 ? 'le bas' : 'le haut'}.`}`}
      style={{ width: '100%', maxWidth: 560, display: 'block', margin: '0 auto', touchAction: ouvert ? 'auto' : 'none', cursor: ouvert ? 'default' : outil ? 'crosshair' : 'grab', userSelect: 'none' }}
      onPointerDown={ouvert ? undefined : e => { const p = lire(e); if (outil) { onPoser(p); return; } tient.current = true; e.currentTarget.setPointerCapture(e.pointerId); onExplorer(p); }}
      onPointerMove={ouvert ? undefined : e => { if (tient.current) onExplorer(lire(e)); }} onPointerUp={() => { tient.current = false; }} onPointerCancel={() => { tient.current = false; }}>
      <Fond/><Releve charges={charges} points={ouvert ? GRILLE : points}/>
      {ouvert && <Solution charges={charges} masse={masse}/>}
      {!ouvert && !outil && <><path d={ressort(x, y, bx, by)} fill="none" stroke={TR} strokeWidth="2"/><circle cx={x} cy={y} r="5" fill={TR}/>
        <Fleche x={bx} y={by} v={[F[0] * 1.3, F[1] * 1.3]} c={ORANGE} l={4}/><Charge x={bx} y={by} s={masse ? 0 : 1} r={14} c={TR}/>
        {n > 6 && <><text x={lx} y={ly} fontSize="21" fontWeight="800" fill={ORANGE}>F</text><path d={`M${lx} ${ly - 19}h13m-5-4l5 4l-5 4`} fill="none" stroke={ORANGE} strokeWidth="2"/></>}</>}
      {reperes.map(r => <Repere key={`${r.x}-${r.y}-${r.s}`} {...r} masse={masse}/>)}
    </svg>);
}

const EXPLICATION = 'La charge d’essai est positive : une charge positive la repousse, les flèches s’en éloignent ; une charge négative l’attire, les flèches pointent vers elle. Plus on est proche, plus la force est grande.';
const EXPLICATION_MASSE = 'La gravitation attire toujours : les flèches pointent vers les astres, jamais à l’opposé. Plus on est proche, plus la force est grande. Il n’existe pas de masse qui repousse, alors qu’une charge peut repousser.';
const nomDe = (a, charges, i) => {
  const c = charges[i], cote = charges.length > 1 ? (c.x <= charges[1 - i].x ? ' de gauche' : ' de droite') : '';
  return a.masse ? `Astre${cote}` : a.pareils ? `Charge${cote}` : `Charge ${c.s > 0 ? 'positive' : 'négative'}`;
};
function Retours({ a, charges, reperes }) {
  return <ul data-verdict={reussi(charges, reperes) ? 'ok' : 'faux'} style={{ listStyle: 'none', margin: '10px 0 0', padding: 0, display: 'grid', gap: 6, fontSize: 15.5, lineHeight: 1.45 }}>
    {juger(charges, reperes).map(({ c, code }, i) => <li key={i} style={{ padding: '8px 12px', borderRadius: 10, borderLeft: `4px solid ${code === 'juste' ? VERT : ORANGE}`, background: code === 'juste' ? '#f0fdf4' : '#fff7ed' }}>
      <b>{nomDe(a, charges, i)} : </b>{code === 'juste' ? (a.masse ? 'bien placé.' : a.pareils ? `bien placée : elle est ${c.s > 0 ? 'positive' : 'négative'}.` : 'bien placée, avec le bon signe.') : code === 'signe' ? 'le bon endroit, mais pas le bon signe. Regarde dans quel sens elle poussait la charge d’essai.' : a.masse ? 'ce n’est pas là. Les flèches pointent vers les astres : prolonge-les pour les trouver.' : `ce n’est pas là. ${c.s > 0 ? 'Les flèches s’éloignent d’elle' : 'Les flèches pointent vers elle'} : prolonge-les pour la trouver.`}</li>)}
  </ul>;
}

// ---------- élève ----------
const DEPART = [W / 2, H / 2];
export function EleveCharge({ a, revele: reveleDirect, envoye, envoyer }) {
  const essai = !envoyer;
  const { masse } = a;
  const [charges, setCharges] = useState(a.charges), [points, setPoints] = useState([DEPART]), [doigt, setDoigt] = useState(DEPART);
  const [reperes, setReperes] = useState([]), [outil, setOutil] = useState(0), [vu, setVu] = useState(false);
  const nb = charges.length, pret = reperes.length === nb, ouvert = essai ? vu : reveleDirect;
  const env = useEnvoi(envoyer, pret ? JSON.stringify(reperes) : null, envoye), miens = ouvert && !essai ? (env.parti ? JSON.parse(env.parti) : []) : reperes;
  const explorer = p => { setDoigt(p); setPoints(l => (l.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 34) ? l : [...l, p])); };
  const nouvelle = q => { setCharges(q); setPoints([DEPART]); setDoigt(DEPART); setReperes([]); setOutil(0); setVu(false); };
  const choix = (v, texte, c) => <button key={v} type="button" data-outil={v} aria-pressed={outil === v} onClick={() => setOutil(v)} style={{ ...styleBouton(outil === v, c), minHeight: 46, fontSize: 15, flex: '1 1 100px', padding: '8px 10px', whiteSpace: 'normal' }}>{texte}</button>;
  return <div data-sim-direct="charge">
    <p style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.45, margin: '10px 0 4px' }}>{a.enonce} {masse ? (nb > 1 ? 'Trouve où ils sont.' : 'Trouve où il est.') : 'Trouve où, et avec quel signe.'}</p>
    {!ouvert && <p style={{ fontSize: 15, lineHeight: 1.45, margin: '0 0 8px', minHeight: '4.35em' }}>{outil ? 'Touche l’endroit où tu places le repère.' : masse ? 'Promène la masse d’essai : un ressort la retient à ton doigt. Chaque passage laisse une flèche, dans le sens de la force.' : 'Promène la charge d’essai, qui est positive : un ressort la retient à ton doigt. Chaque passage laisse une flèche, dans le sens de la force.'}</p>}
    <Boite masse={masse} charges={charges} points={points} reperes={miens} ouvert={ouvert} outil={outil} doigt={doigt} onExplorer={explorer} onPoser={([x, y]) => setReperes(l => poser(l, arrondir({ x, y, s: outil }), { ...a, charges }))}/>
    {!ouvert && <div role="group" aria-label="Que fait ton doigt ?" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>{choix(0, 'Explorer', '#334155')}{masse ? choix(-1, 'Repère', ASTRE) : <>{choix(1, 'Repère +', PLUS)}{choix(-1, 'Repère −', MOINS)}</>}</div>}
    {ouvert && <>{miens.length > 0 && <Retours a={a} charges={charges} reperes={miens}/>}
      <p style={{ fontSize: 15.5, lineHeight: 1.5, margin: '10px 0 0' }}>{masse ? EXPLICATION_MASSE : EXPLICATION}</p>
      <p style={{ fontSize: 13.5, lineHeight: 1.45, margin: '8px 0 0', color: KIT.txt2 }}>{masse ? 'La force varie en 1/d², comme dans la loi de la gravitation universelle. Le dessin n’est pas à l’échelle, et très près d’un astre les flèches sont raccourcies.' : 'La force varie en 1/d², comme dans la loi de Coulomb. Très près d’une charge, les flèches sont raccourcies pour rester lisibles.'}</p></>}
    {essai ? <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
      {vu ? <button type="button" onClick={() => nouvelle(charges)} style={{ ...styleBouton(true, VERT), minHeight: 50, fontSize: 16, flex: '1 1 180px' }}>Recommencer</button>
        : <button type="button" data-corriger onClick={() => { setOutil(0); setVu(true); }} disabled={!pret} style={{ ...styleBouton(true, pret ? VERT : '#64748b'), minHeight: 50, fontSize: 16, flex: '1 1 180px' }}>{pret ? (masse ? 'Voir la réponse' : 'Ouvrir la boîte') : nb > 1 ? 'Pose les deux repères' : 'Pose un repère'}</button>}
      <button type="button" data-autre onClick={() => nouvelle(boiteAuHasard(a))} style={{ ...stylePetitBouton(false), minHeight: 50, fontSize: 15, flex: '1 1 140px' }}>{masse ? 'Une autre zone' : 'Une autre boîte'}</button>
    </div> : !ouvert && <BoutonEnvoi env={env} pret={pret} vide={nb > 1 ? 'Pose les deux repères' : 'Pose un repère'} point={() => coderReperes(reperes, a)}/>}
  </div>;
}

// ---------- professeur ----------
export function ClasseCharge({ a, ...p }) {
  const fictifs = useMemo(() => exemplesCharge(a), [a]), { charges } = a;
  const { masse } = a, signe = c => (c.s > 0 ? 'positive' : 'négative');
  return <CadreClasse {...p} titre={`${a.enonce} ${masse ? 'Où\u00a0?' : 'Où, et de quel signe\u00a0?'}`} nomVoir="Montrer les repères de la classe" fictifs={fictifs}
    visuel={({ tous, points, zone }) => <svg className="sans-zoom" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`La boîte${points ? ', avec les repères de la classe' : ' fermée'}${zone ? `, ouverte : ${charges.map(c => (masse ? 'un astre' : `charge ${signe(c)}`)).join(' et ')}` : ''}.`} style={{ width: '100%', maxHeight: 'calc(100vh - 190px)', display: 'block' }}>
      <Fond/>{zone && <Releve charges={charges} points={GRILLE}/>}
      {!points && !zone && <text x={W / 2} y={H / 2 + 34} textAnchor="middle" fontSize="110" fontWeight="800" fill="#e3c493">?</text>}
      {points && paires(tous).flatMap((t, i) => decoderReperes(t, a).map((r, k) => <g key={`${i}-${k}`} opacity=".7"><Charge {...r} s={masse ? 0 : r.s} r={10} c={couleur(r.s, masse)}/></g>))}
      {zone && <Solution charges={charges} masse={masse}/>}
    </svg>}>
    {({ tous, zone }) => {
      const b = bilanCharge(a, paires(tous).map(t => decoderReperes(t, a)));
      return zone ? <div data-bilan-sim style={{ display: 'grid', gap: 10, fontSize: 16, lineHeight: 1.45 }}>
        {b.total > 0 && b.charges.map((o, i) => <div key={i} style={{ display: 'grid', gap: 6 }}><Barre titre={`${nomDe(a, charges, i)} : ${masse ? 'trouvé' : 'trouvée'}`} nb={o.juste} total={b.total}/>{o.signe > 0 && <Barre titre="Bon endroit, mauvais signe" nb={o.signe} total={b.total} couleur={ORANGE}/>}</div>)}
        <p style={{ margin: 0 }}>{masse ? EXPLICATION_MASSE : EXPLICATION}</p></div>
        : <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45 }}>Chacun explore {masse ? 'la zone' : 'la boîte'} sur son écran avec une {masse ? 'masse d’essai' : 'charge d’essai positive'}, puis pose {charges.length > 1 ? 'ses repères' : 'son repère'}.</p>;
    }}
  </CadreClasse>;
}
