// Scènes, cartes et schémas d'exercices de la simulation 488 « Radioactivité : rayonnements, activité et demi-vie » (Tle STI2D).
// Textes, flèches, cadre SVG : Sti2dPileCommun.jsx. Réutilisable : SceneRayons (trois rayonnements et un écran), SceneDecroissance (courbe à faire glisser, noyaux qui disparaissent).
import { useId, useRef } from "react";
import { KIT } from "../commun";
import { coordSvg } from "./exploAnim";
import { SVG, T, reste, ENCRE, GRIS, VERT, ORANGE, BLEU, ROUGE, VIOLET } from "./Sti2dPileCommun";
import * as M from "./sti2RadioModele";

const { NB, nbf } = M, uid = s => s.replace(/:/g, '');
const hautB = etroit => (etroit ? 58 : 0);                         // téléphone : place des boutons « agrandir » et « Replier »
const cadre = (W, H, etroit, fond) => ({ viewBox: `0 ${-hautB(etroit)} ${W} ${H + hautB(etroit)}`, style: { ...SVG, maxWidth: 560, background: fond } });
const COL = { a: ROUGE, b: BLEU, g: VIOLET };

const Trefle = ({ x, y, r = 16 }) => <g><circle cx={x} cy={y} r={r + 3} fill="#fde047" stroke={ENCRE} strokeWidth="2"/>{[90, 210, 330].map(a => { const a0 = (a - 30) * Math.PI / 180, a1 = (a + 30) * Math.PI / 180; return <path key={a} d={`M${x},${y} L${x + r * Math.cos(a0)},${y + r * Math.sin(a0)} A${r},${r} 0 0 1 ${x + r * Math.cos(a1)},${y + r * Math.sin(a1)} Z`} fill={ENCRE}/>; })}<circle cx={x} cy={y} r={r * 0.24} fill="#fde047" stroke={ENCRE} strokeWidth="1.4"/></g>;
const Poignee = ({ x, y, c = ORANGE, invite }) => <g>{invite && <circle cx={x} cy={y} r="20" fill="#fb7185" className="fo-pulse"/>}<circle className="fo-anneau" cx={x} cy={y} r="13" fill="#fff" stroke={c} strokeWidth="3.5"/><path d={`M${x - 3},${y - 5} l-5,5 l5,5 M${x + 3},${y - 5} l5,5 l-5,5`} fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round"/></g>;
const Seringue = ({ x, y }) => <g transform={`translate(${x} ${y}) rotate(-8)`}><rect x="0" y="-10" width="74" height="20" rx="4" fill="#e0f2fe" stroke="#334155" strokeWidth="2"/><rect x="4" y="-7" width="44" height="14" fill="#fbbf24" opacity="0.8"/>{[16, 30, 44, 58].map(u => <line key={u} x1={u} x2={u} y1="-10" y2="-4" stroke="#334155" strokeWidth="1.4"/>)}<path d="M74,0 H98" stroke="#64748b" strokeWidth="2.4"/><path d="M0,0 H-20 M-20,-11 V11" stroke="#334155" strokeWidth="4"/></g>;

// ══════════ Le service de médecine nucléaire ══════════
export function SceneService({ t = 0, etroit }) {
  const W = 460, H = 292, id = uid(useId());
  return (
    <svg {...cadre(W, H, etroit, '#e8f1f8')} role="img" data-scene-service="1" aria-label="Un service de médecine nucléaire. À gauche, une caisse portant le symbole radioactif et une seringue dans son écran de protection. À droite, un patient allongé entre dans l’anneau d’une caméra.">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dbeafe"/><stop offset="1" stopColor="#f8fafc"/></linearGradient></defs>
      <rect x="0" y={-hautB(etroit)} width={W} height={244 + hautB(etroit)} fill={`url(#${id})`}/><rect x="0" y="244" width={W} height="48" fill="#cbd5e1"/>
      {/* table et caisse */}
      <path d="M20,196 H188 M34,196 V244 M174,196 V244" stroke="#64748b" strokeWidth="8"/>
      <rect x="34" y="138" width="78" height="56" rx="6" fill="#94a3b8" stroke="#475569" strokeWidth="2.5"/><Trefle x={73} y={166} r={17}/>
      <rect x="122" y="150" width="62" height="44" rx="6" fill="#475569" stroke="#0f172a" strokeWidth="2"/><Seringue x={136} y={146}/>
      <T x={74} y={126} s={16}>colis livré</T><T x={164} y={222} s={17}>seringue</T><T x={164} y={240} s={17}>blindée</T>
      {/* caméra annulaire et patient */}
      <circle cx="368" cy="150" r="78" fill="#f1f5f9" stroke="#64748b" strokeWidth="3"/><circle cx="368" cy="150" r="44" fill="#1e293b"/>
      <rect x="220" y="164" width="170" height="14" rx="6" fill="#0369a1"/><path d="M250,178 V244 M340,178 V244" stroke="#64748b" strokeWidth="7"/>
      <circle cx="362" cy="150" r="14" fill="#f2c9a1" stroke="#7c4a21" strokeWidth="2"/><rect x="236" y="148" width="112" height="17" rx="8" fill="#38bdf8" stroke="#0369a1" strokeWidth="2"/>
      {[0, 1, 2].map(i => { const u = reste(t * 0.5 + i / 3, 1); return <g key={i} opacity={1 - u}><circle cx="300" cy="156" r={6 + 40 * u} fill="none" stroke={VIOLET} strokeWidth="2" strokeDasharray="3 5"/></g>; })}
      <T x={368} y={58} s={16}>caméra</T><T x={278} y={222} s={16}>patient</T>
      <T x={230} y={276} s={15.5} c="#334155" halo={false}>Un service de médecine nucléaire</T>
    </svg>);
}

// ══════════ Trois rayonnements et un écran ══════════
const XS = 78, XE = 298, XP = 374;
// ecran : null | 'papier' | 'alu' | 'plomb' ; seul : 'a' | 'b' | 'g' pour n'en montrer qu'un ; noms : écrit la nature de la particule
export function SceneRayons({ ecran = null, seul = null, noms = false, t = 0, etroit }) {
  const W = 460, H = 292, liste = seul ? [seul] : ['a', 'b', 'g'];
  const grain = (r, x, y, i) => r === 'a' ? <g key={i}>{[[-4, -4, ROUGE], [4, -3, '#64748b'], [-3, 4, '#64748b'], [4, 4, ROUGE]].map(([dx, dy, c], i) => <circle key={i} cx={x + dx} cy={y + dy} r="4.6" fill={c} stroke="#fff" strokeWidth="0.8"/>)}</g>
    : r === 'b' ? <circle key={i} cx={x} cy={y} r="6" fill={BLEU} stroke="#fff" strokeWidth="1.2"/>
      : <path key={i} d={Array.from({ length: 11 }, (_, i) => `${i ? 'L' : 'M'}${x - 15 + 3 * i},${y + 6 * Math.sin(i * Math.PI / 2.5)}`).join(' ')} fill="none" stroke={VIOLET} strokeWidth="2.8" strokeLinecap="round"/>;
  const lab = ecran ? M.ECRANS[ecran].nom : 'aucun écran';
  return (
    <svg {...cadre(W, H, etroit, '#f8fafc')} role="img" data-scene-rayons={ecran || 'aucun'} aria-label={`Des rayonnements partent d’une source vers un détecteur. Écran : ${lab}. ${liste.map(r => { const p = M.passe(r, ecran); return `Rayonnement ${M.RAYONS[r].nom} : ${p === false ? 'arrêté' : p === 'attenue' ? 'en grande partie arrêté' : 'il passe'}.`; }).join(' ')}`}>
      <Trefle x={38} y={142} r={20}/><T x={40} y={186} s={15.5}>source</T>
      <rect x={XP} y="40" width="34" height="204" rx="8" fill="#334155"/><T x={XP + 17} y={28} s={15.5}>détecteur</T>
      {liste.map((r, k) => {
        const y = seul ? 142 : 72 + k * 70, p = M.passe(r, ecran), fin = p === false ? XE - 6 : XP;
        return <g key={r}>
          <line x1={XS} x2={fin} y1={y} y2={y} stroke={COL[r]} strokeWidth="1.6" strokeDasharray="3 5" opacity="0.6"/>
          {Array.from({ length: 5 }, (_, i) => { const u = reste(t * (r === 'a' ? 0.28 : r === 'b' ? 0.42 : 0.55) + i / 5, 1), x = XS + u * (XP - 8 - XS); return x > fin - 4 || (p === 'attenue' && x > XE && i % 3) ? null : grain(r, x, y, i); })}
          <T x={XS - 8} y={y - 18} s={noms ? 16.5 : 18} c={COL[r]} a="start">{M.RAYONS[r].nom}{noms ? ` : ${M.RAYONS[r].particule}` : ''}</T>
          <circle cx={XP + 17} cy={y} r="9" fill={p === false ? '#1e293b' : p === 'attenue' ? '#fbbf24' : '#4ade80'} stroke="#e2e8f0" strokeWidth="2"/>
          {p === false && <path d={`M${XE + 14},${y - 9} l16,18 M${XE + 30},${y - 9} l-16,18`} stroke={VERT} strokeWidth="4" strokeLinecap="round"/>}
        </g>; })}
      {ecran && <rect x={XE - (ecran === 'plomb' ? 14 : ecran === 'alu' ? 6 : 2)} y="34" width={ecran === 'plomb' ? 28 : ecran === 'alu' ? 12 : 4} height="214" rx="2" fill={ecran === 'plomb' ? '#475569' : ecran === 'alu' ? '#94a3b8' : '#e7e5da'} stroke="#334155" strokeWidth="1.6"/>}
      <T x={XE} y={270} s={15.5} c={ENCRE}>{lab}</T>
    </svg>);
}

// ══════════ Activité mesurée sur une goutte de contrôle ══════════
// u : avancement du comptage (0 à 1)
export function SceneCompteur({ u = 0, t = 0, etroit, N = M.CONTROLE.N, duree = M.CONTROLE.duree }) {
  const W = 460, H = 260, n = Math.round(N * u), s = duree * u, actif = u > 0 && u < 1;
  return (
    <svg {...cadre(W, H, etroit, '#f1f5f9')} role="img" data-scene-compteur={n} aria-label={`Un compteur placé devant une goutte radioactive. Il a compté ${nbf(n)} désintégrations en ${nbf(s)} secondes.`}>
      <rect x="0" y="214" width={W} height="46" fill="#cbd5e1"/>
      <path d="M40,190 H122 L112,214 H50 Z" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5"/><path d="M68,184 q13,-22 26,0 q-13,12 -26,0 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="2"/><T x={82} y={240} s={16}>goutte</T>
      {actif && Array.from({ length: 10 }, (_, i) => { const v = reste(t * 1.6 + i * 0.317, 1), a = -1.9 + reste(i * 0.618, 1) * 1.9; return <circle key={i} cx={81 + 90 * v * Math.cos(a)} cy={178 + 90 * v * Math.sin(a)} r="3" fill={VIOLET} opacity={1 - v}/>; })}
      <g transform="translate(118 112) rotate(35)"><rect x="-6" y="-22" width="92" height="44" rx="20" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5"/><ellipse cx="-4" cy="0" rx="7" ry="21" fill="#94a3b8" stroke="#475569" strokeWidth="2"/></g>
      <path d="M188,160 C220,188 232,150 252,130" fill="none" stroke="#334155" strokeWidth="3"/>
      <rect x="244" y="30" width="200" height="180" rx="14" fill="#334155" stroke="#0f172a" strokeWidth="2.5"/>
      <T x={344} y={56} s={15.5} c="#fff" halo={false}>désintégrations</T><rect x="262" y="66" width="164" height="44" rx="6" fill="#0f172a"/><text x="414" y="97" textAnchor="end" fontSize="28" fontWeight="800" fill="#4ade80">{nbf(n)}</text>
      <T x={344} y={140} s={15.5} c="#fff" halo={false}>durée</T><rect x="262" y="150" width="164" height="44" rx="6" fill="#0f172a"/><text x="414" y="181" textAnchor="end" fontSize="28" fontWeight="800" fill="#fde68a">{nbf(s)}{NB}s</text>
    </svg>);
}

// ══════════ Décroissance : noyaux et courbe ══════════
const NB_PTS = 96;
// Ordre fixe de disparition des 96 points : le k-ième disparaît quand la fraction restante passe sous 1 − (k + 0,5) ⁄ 96
const RANG = (() => { const o = Array.from({ length: NB_PTS }, (_, i) => i); let g = 7; for (let i = NB_PTS - 1; i > 0; i--) { g = (g * 48271) % 2147483647; const j = g % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; })();
export function Noyaux({ fraction, x = 8, y = 4, pas = 18.5 }) {
  const reste_ = Math.round(NB_PTS * fraction);
  return <g>{RANG.map((rang, i) => <circle key={i} cx={x + (i % 24 + 0.5) * pas} cy={y + (Math.floor(i / 24) + 0.5) * 14} r="5.6" fill={rang < reste_ ? ORANGE : '#e2e8f0'} stroke={rang < reste_ ? '#7c2d12' : '#cbd5e1'} strokeWidth="1"/>)}</g>;
}
// th, A0 : demi-vie (dans l'unité u) et activité initiale ; t : instant choisi ; tMax ; onT : curseur à faire glisser ;
// reperes : nombre de demi-vies marquées (lecture graphique donnée après réponse) ; vise : activité à atteindre ; autre : { th, nom } deuxième courbe
export function SceneDecroissance({ th, A0, u, t, tMax, onT, pas = 1, reperes = 0, vise, autre, nom, unite = 'MBq', heure, noyaux = true, etroit, invite, cache }) {
  const ref = useRef(null), W = 460, x0 = 62, x1 = 440, yb = noyaux ? 296 : 232, yh = noyaux ? 120 : 56, H = yb + 62;
  const X = v => x0 + (x1 - x0) * v / tMax, Y = a => yb - (yb - yh) * a / A0, A = M.activite(A0, t, th), borne = v => Math.min(tMax, Math.max(0, Math.round(v / pas) * pas));
  const poser = ev => { const { X: px } = coordSvg(ref.current, ev); onT(borne((px - x0) / (x1 - x0) * tMax)); };
  const clavier = ev => { const q = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[ev.key]; if (q) { ev.preventDefault(); onT(borne(t + q * pas)); } };
  const courbe = h => Array.from({ length: 121 }, (_, i) => `${X(tMax * i / 120).toFixed(1)},${Y(M.activite(A0, tMax * i / 120, h)).toFixed(1)}`).join(' ');
  const gradT = []; { const brut = tMax / 5, g = 10 ** Math.floor(Math.log10(brut)), k = [1, 2, 2.5, 5, 10].find(v => v * g >= brut) * g; for (let v = 0; v <= tMax * 1.001; v += k) gradT.push(v); }
  const dec = v => (Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1), affA = A < 10 ? 1 : 0;
  return (
    <svg ref={ref} {...cadre(W, H, etroit, '#fff')} role={onT ? 'group' : 'img'} data-scene-decroissance={Math.round(A)} aria-label={`Activité ${nom ? `du ${nom} ` : ''}au cours du temps : ${nbf(A0)} ${unite} au départ, la courbe descend de plus en plus lentement.${cache ? '' : ` Après ${nbf(t, dec(t))} ${u}, ${nbf(A, affA)} ${unite}.`}`}>
      {noyaux && <><Noyaux fraction={A / A0}/><T x={230} y={76} s={15.5} c={ORANGE}>orange : noyaux pas encore désintégrés</T></>}
      <T x={8} y={yh - 16} s={15.5} a="start" c={ENCRE}>activité ({unite})</T>
      {[1, 0.75, 0.5, 0.25].map(k => <g key={k}><line x1={x0} x2={x1} y1={Y(A0 * k)} y2={Y(A0 * k)} stroke="#e2e8f0" strokeWidth="1.5"/><T x={x0 - 6} y={Y(A0 * k) + 5} s={15} a="end" w={600}>{nbf(A0 * k)}</T></g>)}
      <path d={`M${x0},${yh - 8} V${yb} H${x1 + 6}`} fill="none" stroke={ENCRE} strokeWidth="2.2"/><T x={x0 - 6} y={yb + 5} s={15} a="end" w={600}>0</T>
      {gradT.map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={yb} y2={yb + 6} stroke={ENCRE} strokeWidth="1.8"/><T x={X(v)} y={yb + 24} s={15} w={600}>{nbf(v, dec(v))}</T></g>)}
      <T x={(x0 + x1) / 2} y={yb + 50} s={15} c={GRIS}>temps écoulé ({u})</T>
      {Array.from({ length: reperes }, (_, i) => { const tt = th * (i + 1), a = A0 * M.restant(i + 1); return tt > tMax ? null : <g key={i}><path d={`M${x0},${Y(a)} H${X(tt)} V${yb}`} fill="none" stroke={VERT} strokeWidth="2.2" strokeDasharray="6 5"/><circle cx={X(tt)} cy={Y(a)} r="4.5" fill={VERT}/></g>; })}
      {vise && <><line x1={x0} x2={x1} y1={Y(vise)} y2={Y(vise)} stroke={BLEU} strokeWidth="2.4" strokeDasharray="8 5"/><T x={x1} y={Y(vise) - 8} s={15} a="end" c={BLEU}>{nbf(vise)}{NB}{unite}</T></>}
      <polyline points={courbe(th)} fill="none" stroke={ORANGE} strokeWidth="4"/>
      {autre && <><polyline points={courbe(autre.th)} fill="none" stroke={BLEU} strokeWidth="4" strokeDasharray="10 5"/><T x={x1} y={yh - 16} s={15.5} a="end" c={BLEU}>{autre.nom}</T><T x={158} y={yh - 16} s={15.5} a="start" c={ORANGE}>{nom}</T></>}
      <line x1={X(t)} x2={X(t)} y1={Y(A)} y2={yb} stroke={ENCRE} strokeWidth="1.8" strokeDasharray="4 3"/>
      {autre && <circle cx={X(t)} cy={Y(M.activite(A0, t, autre.th))} r="7" fill={BLEU} stroke="#fff" strokeWidth="2"/>}
      {!cache && !autre && <T x={Math.min(x1 - 4, Math.max(x0 + 70, X(t) + 12))} y={Math.max(yh - 2, Y(A) - 18)} s={16.5} a="start" c={ORANGE}>{heure ? `${heure} : ` : ''}{nbf(A, affA)}{NB}{unite}</T>}
      {onT ? <g className="fo-poignee" role="slider" tabIndex={0} aria-label="Temps écoulé" aria-valuemin={0} aria-valuemax={tMax} aria-valuenow={t} aria-valuetext={`${nbf(t, dec(t))} ${u}`} onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); poser(ev); }} onPointerMove={ev => { if (ev.currentTarget.hasPointerCapture(ev.pointerId)) poser(ev); }} onKeyDown={clavier}><rect x={X(t) - 28} y={yh - 4} width="56" height={yb - yh + 34} fill="transparent"/><Poignee x={X(t)} y={Y(A)} invite={invite}/></g>
        : <circle cx={X(t)} cy={Y(A)} r="7" fill={ORANGE} stroke="#fff" strokeWidth="2"/>}
    </svg>);
}

// ══════════ Cartes « À retenir » (300 de large) ══════════
const CARTE = { width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: '#fff', borderRadius: 10 };
const C = p => <T s={14.5} halo={false} {...p}/>;
export const CarteOrigine = () => (
  <svg viewBox="0 0 300 152" role="img" style={CARTE} aria-label="Radioactivité naturelle : des noyaux présents dans la nature, par exemple le radon du sol. Radioactivité artificielle : des noyaux fabriqués par l’être humain, par exemple le fluor 18 produit dans un accélérateur.">
    <rect x="8" y="8" width="138" height="136" rx="10" fill="#dcfce7"/><rect x="154" y="8" width="138" height="136" rx="10" fill="#ede9fe"/>
    <C x={77} y={34} c={VERT}>naturelle</C><C x={223} y={34} c={VIOLET}>artificielle</C><C x={77} y={70} w={600}>noyaux présents</C><C x={77} y={90} w={600}>dans la nature</C><C x={223} y={70} w={600}>noyaux fabriqués</C><C x={223} y={90} w={600}>par l’humain</C><C x={77} y={128}>radon du sol</C><C x={223} y={128}>fluor 18</C></svg>);
export const CarteRayons = () => (
  <svg viewBox="0 0 300 176" role="img" style={CARTE} aria-label="Les rayonnements : alpha, noyaux d’hélium 4, arrêtés par une feuille de papier ; bêta, électrons ou positons, arrêtés par quelques millimètres d’aluminium ; gamma, photons, atténués par du plomb épais.">
    {[['α', ROUGE, 'noyau d’hélium 4', 'papier'], ['β', BLEU, 'électron, positon', 'aluminium'], ['γ', VIOLET, 'photon', 'plomb épais']].map(([n, c, p, e], i) => <g key={n}><rect x="6" y={6 + i * 56} width="288" height="50" rx="10" fill="#f8fafc" stroke={c} strokeWidth="2"/><circle cx="34" cy={31 + i * 56} r="17" fill={c}/><C x={34} y={38 + i * 56} c="#fff" s={19}>{n}</C><C x={62} y={27 + i * 56} a="start">{p}</C><C x={62} y={47 + i * 56} a="start" w={600}>{i === 2 ? 'atténué par : ' : 'arrêté par : '}{e}</C></g>)}</svg>);
export const CarteActivite = () => (
  <svg viewBox="0 0 300 140" role="img" style={CARTE} aria-label="L’activité A est le nombre de désintégrations par seconde. A égale N divisé par delta t. Unité : le becquerel, Bq. Un becquerel correspond à une désintégration par seconde.">
    <C x={114} y={40} s={24} c={ORANGE}>A =</C><C x={166} y={25} s={19} c={ORANGE}>N</C><line x1="148" x2="186" y1="33" y2="33" stroke={ORANGE} strokeWidth="2.5"/><C x={166} y={53} s={19} c={ORANGE}>Δt</C><C x={150} y={84} w={600}>N désintégrations pendant Δt secondes</C><C x={150} y={108} c={BLEU}>unité : le becquerel (Bq)</C><C x={150} y={130} w={600}>1{NB}Bq : 1 désintégration par seconde</C></svg>);
export const CarteDemiVie = () => (
  <svg viewBox="0 0 300 170" role="img" style={CARTE} aria-label="La demi-vie t un demi est la durée au bout de laquelle la moitié des noyaux se sont désintégrés. L’activité est aussi divisée par deux. Après deux demi-vies, il en reste un quart.">
    <path d="M34,14 V128 H282" fill="none" stroke={ENCRE} strokeWidth="2"/><polyline points={Array.from({ length: 61 }, (_, i) => `${34 + i * 4},${128 - 100 * 0.5 ** (i / 20)}`).join(' ')} fill="none" stroke={ORANGE} strokeWidth="3.5"/>
    {[[1, 78, 'A₀ ⁄ 2'], [2, 103, 'A₀ ⁄ 4']].map(([k, y, n]) => <g key={k}><path d={`M34,${y} H${34 + 80 * k} V128`} fill="none" stroke={VERT} strokeWidth="2" strokeDasharray="5 4"/><C x={60} y={y - 4} c={VERT}>{n}</C></g>)}
    <C x={22} y={32}>A₀</C><C x={114} y={147}>t½</C><C x={194} y={147}>2 t½</C><C x={150} y={166} w={600}>t½ : la moitié disparaît, à chaque fois</C></svg>);
export const CarteComparer = () => (
  <svg viewBox="0 0 300 166" role="img" style={CARTE} aria-label="Comparer deux sources : plus la demi-vie est courte, plus l’activité diminue vite.">
    <path d="M24,10 V118 H286" fill="none" stroke={ENCRE} strokeWidth="2"/>{[[30, ORANGE, undefined], [130, BLEU, '9 5']].map(([h, c, d]) => <polyline key={c} points={Array.from({ length: 66 }, (_, i) => `${24 + i * 4},${118 - 100 * 0.5 ** (i * 4 / h)}`).join(' ')} fill="none" stroke={c} strokeWidth="3.5" strokeDasharray={d}/>)}
    <C x={166} y={20} c={BLEU}>t½ longue : lentement</C><C x={132} y={100} c={ORANGE} a="start">t½ courte : vite</C><C x={150} y={140} w={600}>Même activité au départ :</C><C x={150} y={159} w={600}>seule la demi-vie fait la différence.</C></svg>);

// ══════════ Schémas d'exercices ══════════
const Rep = ({ x, y, l, vx, vy }) => <g><line x1={x} y1={y} x2={vx} y2={vy} stroke={ENCRE} strokeWidth="1.8"/><circle cx={vx} cy={vy} r="3" fill={ENCRE}/><circle cx={x} cy={y} r="13" fill="#fff" stroke={ENCRE} strokeWidth="2"/><T x={x} y={y + 6} s={16} halo={false}>{l}</T></g>;
export function SchemaSti2Rad({ titre, vue, lignes = [], textes = [] , sansReperes }) {
  const base = { ...SVG, maxWidth: 420, background: '#f8fafc' };
  const courbes = () => <g><path d="M40,-10 V150 H384" fill="none" stroke={ENCRE} strokeWidth="2.2"/>{[[50, ORANGE, undefined], [180, BLEU, '10 6']].map(([h, c, d]) => <polyline key={c} points={Array.from({ length: 85 }, (_, i) => `${40 + i * 4},${150 - 140 * 0.5 ** (i * 4 / h)}`).join(' ')} fill="none" stroke={c} strokeWidth="4" strokeDasharray={d}/>)}<T x={86} y={-20} s={16}>activité</T><T x={348} y={174} s={16}>temps</T><T x={340} y={90} s={18} c={BLEU}>Y</T><T x={150} y={136} s={18} c={ORANGE}>X</T></g>;
  return (
    <figure style={{ margin: 0 }}>
      {vue === 'flacon' && <svg viewBox="0 -44 400 240" role="img" style={base} aria-label={`${titre}. Trois éléments repérés A, B et C.`}>
        <rect x="0" y="170" width="400" height="26" fill="#cbd5e1"/><rect x="132" y="44" width="136" height="126" rx="10" fill="#94a3b8" stroke="#475569" strokeWidth="3"/><rect x="176" y="16" width="48" height="30" rx="5" fill="#475569"/><rect x="156" y="66" width="88" height="62" rx="6" fill="#fff"/><Trefle x={200} y={97} r={20}/><rect x="166" y="136" width="68" height="22" fill="#fef9c3" stroke="#a16207"/><T x={200} y={153} s={15} halo={false}>740 MBq</T>{!sansReperes && <><Rep x={62} y={30} l="A" vx={178} vy={28}/><Rep x={342} y={96} l="B" vx={228} vy={97}/><Rep x={62} y={146} l="C" vx={166} vy={148}/></>}</svg>}
      {vue === 'detecteur' && <svg viewBox="0 -44 400 240" role="img" style={base} aria-label={`${titre}. Un détecteur de fumée ouvert. ${textes.join(' ; ')}.`}>
        <rect x="0" y="-44" width="400" height="30" fill="#e7e5e4"/><path d="M90,-14 H310 V26 Q310,90 200,90 Q90,90 90,26 Z" fill="#f8fafc" stroke="#475569" strokeWidth="3"/><Trefle x={158} y={32} r={16}/><rect x="212" y="14" width="64" height="38" rx="5" fill="#1e293b"/><path d="M176,32 H208" stroke={ROUGE} strokeWidth="3" strokeDasharray="5 4"/>{textes.map((x, i) => <T key={x} x={200} y={126 + i * 28} s={17}>{x}</T>)}</svg>}
      {vue === 'ecrans' && <svg viewBox="0 -44 400 240" role="img" style={base} aria-label={`${titre}. Une source émet des rayons gamma vers une manipulatrice ; trois écrans possibles : papier, aluminium, plomb.`}>
        <Trefle x={40} y={60} r={18}/>{[36, 60, 84].map(y => <path key={y} d={Array.from({ length: 31 }, (_, i) => `${i ? 'L' : 'M'}${66 + i * 5},${y + 6 * Math.sin(i * Math.PI / 3)}`).join(' ')} fill="none" stroke={VIOLET} strokeWidth="2.6"/>)}<circle cx="348" cy="30" r="20" fill="#f2c9a1" stroke="#7c4a21" strokeWidth="2"/><path d="M322,56 h52 v94 h-52 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2"/><T x={40} y={108} s={16}>γ</T>{[[76, 'papier', 4, '#e7e5da'], [176, 'aluminium', 12, '#94a3b8'], [276, 'plomb', 28, '#475569']].map(([x, n, w, c]) => <g key={n}><rect x={x - w / 2} y="118" width={w} height="56" fill={c} stroke="#334155" strokeWidth="1.5"/><T x={x} y={192} s={16}>{n}</T></g>)}</svg>}
      {vue === 'granite' && <svg viewBox="0 -44 400 240" role="img" style={{ ...base, background: '#dbeefa' }} aria-label={`${titre}. Une maison en granite construite sur un sol d’où sort du radon.`}>
        <rect x="0" y="132" width="400" height="64" fill="#a8a29e"/><path d="M112,132 V50 H288 V132 Z" fill="#d6d3d1" stroke="#57534e" strokeWidth="3"/><path d="M92,54 L200,-20 L308,54 Z" fill="#7c2d12"/><rect x="180" y="86" width="40" height="46" fill="#7c4a21"/>{[40, 72, 328, 360].map((x, i) => <path key={x} d={`M${x},184 q-10,-14 0,-26 q10,-12 0,-24`} fill="none" stroke={ROUGE} strokeWidth="3" opacity={i % 2 ? 0.7 : 1}/>)}<T x={200} y={172} s={17}>radon 222, sortant du sol</T></svg>}
      {vue === 'bacs' && <svg viewBox="0 -44 400 240" role="img" style={base} aria-label={`${titre}. Poubelles blindées de déchets radioactifs. ${textes.join(' ; ')}.`}>
        <rect x="0" y="150" width="400" height="46" fill="#cbd5e1"/>{(textes.length > 1 ? [[108, 'X'], [292, 'Y']] : [[200, '']]).map(([x, n], i) => <g key={n}><rect x={x - 46} y="34" width="92" height="118" rx="10" fill="#94a3b8" stroke="#475569" strokeWidth="3"/><rect x={x - 54} y="20" width="108" height="18" rx="6" fill="#475569"/><Trefle x={x} y={90} r={20}/><T x={x} y={6} s={18}>{n}</T><T x={x} y={176} s={16}>{textes[i]}</T></g>)}</svg>}
      {vue === 'courbes' && <svg viewBox="0 -44 400 240" role="img" style={base} aria-label={`${titre}. Deux courbes d’activité en fonction du temps, partant de la même valeur : X descend vite, Y descend lentement.`}>{courbes()}</svg>}
      {vue === 'compteur' && <svg viewBox="0 -44 400 176" role="img" style={base} aria-label={`${titre}. ${textes.join(' ; ')}.`}>
        <path d="M30,84 H110 L100,108 H40 Z" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5"/><path d="M57,78 q13,-22 26,0 q-13,12 -26,0 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="2"/><g transform="translate(104 30) rotate(35)"><rect x="-4" y="-16" width="62" height="32" rx="14" fill="#e2e8f0" stroke="#475569" strokeWidth="2.5"/></g><rect x="196" y="-20" width="184" height="130" rx="12" fill="#334155"/>{textes.map((x, i) => <g key={x}><rect x="210" y={-8 + i * 56} width="156" height="42" rx="6" fill="#0f172a"/><text x="288" y={20 + i * 56} textAnchor="middle" fontSize="19" fontWeight="800" fill={i ? '#fde68a' : '#4ade80'}>{x}</text></g>)}</svg>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{lignes.map(l => <span key={l}> · {l}</span>)}</figcaption>
    </figure>);
}
