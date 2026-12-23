/* eslint-disable react-refresh/only-export-components -- hook de défilement partagé avec la simulation */
// Scènes de la simulation 70 « Courant électrique et débit de charges » (1G spécialité).
//  SceneFil : circuit pile, interrupteur, lampe, et loupe sur l'intérieur du fil. SceneSolution : bécher d'eau que l'on sale. SceneCompteur : charges comptées
//  à travers une section du fil. SceneTelephone : batterie qui se vide. Tailles et vitesses non à l'échelle (voir hypothèses).
import { useEffect, useRef, useState } from "react";
import { KIT } from "../commun";
import { pointsSurFil } from "./elecOutils";
import * as M from "./debitChargesModele";

const { NB, nbf } = M;
export const ORANGE = '#c2410c', BLEU = '#1d4ed8', VERT = '#15803d', ENCRE = '#0f172a', GRIS = '#475569';
const lisible = { stroke: '#fff', strokeWidth: 5, paintOrder: 'stroke', strokeLinejoin: 'round' };
const reduit = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const cadre = (max = 620, fond = '#f3e9db') => ({ display: 'block', margin: '0 auto', maxWidth: max, borderRadius: 14, border: `1px solid ${KIT.bord}`, background: fond, userSelect: 'none', WebkitUserSelect: 'none' });

// Distance parcourue à la vitesse v (unités du dessin par seconde) : cumulée, donc sans saut quand v change
export function useDerive(v) {
  const [d, setD] = useState(0), ref = useRef(v);
  useEffect(() => { ref.current = v; });
  useEffect(() => {
    if (reduit()) return undefined;
    let id, av = null;
    const pas = t => { const dt = av === null ? 0 : Math.min(0.05, (t - av) / 1000); av = t; if (ref.current) setD(o => o + dt * ref.current); id = requestAnimationFrame(pas); };
    id = requestAnimationFrame(pas); return () => cancelAnimationFrame(id);
  }, []);
  return d;
}
export const bouton = (f, label, presse) => (f ? { role: 'button', tabIndex: 0, 'aria-label': label, ...(presse === undefined ? {} : { 'aria-pressed': presse }), onClick: f, onKeyDown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } }, className: 'dc2-clic' } : {});
export const Fl = ({ x1, x2, y, c, w = 5 }) => { const s = Math.sign(x2 - x1); return <g><line x1={x1} x2={x2 - 12 * s} y1={y} y2={y} stroke={c} strokeWidth={w}/><path d={`M${x2},${y} l${-19 * s},-10 v20 z`} fill={c}/></g>; };
export const Txt = ({ x, y, c = ENCRE, s = 21, a = 'middle', children, nu }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight="800" fill={c} {...(nu ? {} : lisible)}>{children}</text>;
export const Defs = () => <defs>
  <radialGradient id="dc2-halo"><stop offset="0" stopColor="#fde047" stopOpacity="0.95"/><stop offset="0.45" stopColor="#fde047" stopOpacity="0.5"/><stop offset="1" stopColor="#fde047" stopOpacity="0"/></radialGradient>
  <linearGradient id="dc2-cuivre" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e9a06b"/><stop offset="0.25" stopColor="#fbdcc0"/><stop offset="0.75" stopColor="#f7cda8"/><stop offset="1" stopColor="#d98a52"/></linearGradient>
  <linearGradient id="dc2-pile" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#475569"/><stop offset="0.3" stopColor="#94a3b8"/><stop offset="1" stopColor="#1e293b"/></linearGradient>
  <linearGradient id="dc2-cap" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c2410c"/><stop offset="0.3" stopColor="#fdba74"/><stop offset="1" stopColor="#9a3412"/></linearGradient>
  <filter id="dc2-ombre" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.28"/></filter>
</defs>;
export const Table = ({ y0 = -20, h = 500 }) => <g stroke="#e6d6bf" strokeWidth="2"><path d={`M0,${y0 - 48} H680`}/>{Array.from({ length: Math.ceil(h / 88) }, (_, i) => y0 + 40 + 88 * i).map(y => <line key={y} x1="0" x2="680" y1={y} y2={y}/>)}</g>;
export const Cable = ({ pts }) => { const p = pts.map(q => q.join(',')).join(' '); return <g fill="none" strokeLinejoin="round" strokeLinecap="round"><polyline points={p} stroke="#1e3a5f" strokeWidth="10"/><polyline points={p} stroke="#5b7fa8" strokeWidth="2.6" transform="translate(-1 -2.4)" opacity="0.75"/></g>; };
const Electron = ({ x, y, r = 9, c = BLEU, o }) => <g opacity={o}><circle cx={x} cy={y} r={r} fill={c} stroke="#fff" strokeWidth="1.6"/><path d={`M${x - r * 0.5},${y} h${r}`} stroke="#fff" strokeWidth="2.2"/></g>;

// Ampoule sur son support ; ecl : éclat de 0 à 1
export const Ampoule = ({ x, y, ecl }) => <g transform={`translate(${x} ${y})`}>
  {ecl > 0.01 && <circle cy="-40" r={34 + 40 * ecl} fill="url(#dc2-halo)" opacity={0.3 + 0.7 * ecl}/>}
  <rect x="-46" y="-14" width="92" height="32" rx="8" fill="#334155" stroke="#1e293b" strokeWidth="1.5"/><rect x="-11" y="-28" width="22" height="19" rx="2" fill="#d6d3d1" stroke="#78716c"/>
  <path d="M-9,-26 C-10,-33 -23,-36 -23,-49 A23,23 0 0 1 23,-49 C23,-36 10,-33 9,-26 Z" fill={ecl > 0.02 ? `rgba(253,224,71,${0.25 + 0.7 * ecl})` : 'rgba(226,240,250,0.85)'} stroke="#64748b" strokeWidth="1.8"/>
  <path d="M-4,-28 L-8,-47 L-4,-53 L0,-46 L4,-53 L8,-47 L4,-28" fill="none" stroke={ecl < 0.01 ? '#57534e' : ecl < 0.5 ? '#ea580c' : '#fff7ed'} strokeWidth="2.4" strokeLinejoin="round"/>
  <path d="M-14,-56 A16,16 0 0 1 -4,-65" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.8"/></g>;
// Pile cylindrique ; sens = 1 : borne + à droite
const Pile = ({ x, y, sens }) => <g transform={`translate(${x} ${y})`} filter="url(#dc2-ombre)">
  <g style={{ transform: `scaleX(${sens})`, transition: 'transform .35s ease' }}><rect x="-62" y="-24" width="116" height="48" rx="7" fill="url(#dc2-pile)"/><rect x="16" y="-24" width="38" height="48" rx="5" fill="url(#dc2-cap)"/><rect x="54" y="-9" width="9" height="18" rx="2" fill="#e2e8f0" stroke="#64748b"/></g>
  <text x={35 * sens} y="9" textAnchor="middle" fontSize="27" fontWeight="800" fill="#fff">+</text><text x={-38 * sens} y="8" textAnchor="middle" fontSize="27" fontWeight="800" fill="#fff">−</text></g>;
const Interrupteur = ({ x, y, ferme }) => <g transform={`translate(${x} ${y})`}>
  <rect x="-48" y="-12" width="96" height="30" rx="8" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" filter="url(#dc2-ombre)"/>
  <g style={{ transform: `rotate(${ferme ? 0 : -32}deg)`, transformOrigin: '-30px -6px', transformBox: 'view-box', transition: 'transform .2s ease' }}><path d="M-30,-6 H30" stroke="#b45309" strokeWidth="8" strokeLinecap="round"/><circle cx="33" cy="-6" r="8.5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.6"/></g>
  <circle cx="-30" cy="-6" r="7" fill="#fbbf24" stroke="#92400e" strokeWidth="1.8"/><circle cx="33" cy="4" r="5" fill="#fbbf24" stroke="#92400e" strokeWidth="1.6"/></g>;

// ══════════ 1. Dans le fil ══════════
// on : { inter(), pile() } ; S : section en mm² (0,5 à 2) ; I : intensité (A) ; repere : un électron est coloré ; sensVisibles : flèches affichées
const LX = 340, LY = 296, LR = 132;
export function SceneFil({ t, etroit, ferme, sens = 1, on = {}, invite, S = 1.5, I = 1, repere, sensVisibles, legende = true, note }) {
  const v = ferme ? 24 * I * 1.5 / S * sens : 0, d = useDerive(v);         // dessin : vitesse ∝ I / S, électrons vers la droite si sens = 1
  const n = Math.round(S * 2), h = 54 * n + 14, pas = 58, y0 = r => LY + (r - (n - 1) / 2) * 54, L = pas * 6;
  const ions = [], elec = [];
  for (let r = 0; r < n; r++) for (let k = 0; k < 6; k++) {
    ions.push([LX - L / 2 + pas * k + (r % 2) * 29, y0(r) + 1.4 * Math.sin(t * 9 + k * 2 + r)]);
    const j = r * 6 + k, x = ((pas * k + 29 + (r % 2) * 29 + d) % L + L) % L - L / 2 + LX;
    elec.push([x + 8 * Math.sin(t * 5.1 + j * 2.3) + 5 * Math.sin(t * 8.3 + j), y0(r) + (k % 2 ? 19 : -19) + 5 * Math.cos(t * 6.7 + j * 1.7), j]);
  }
  const mid = Math.floor(n / 2) * 6 + 2, fil = [[170, 84], [610, 84], [610, LY], [70, LY], [70, 84], [170, 84]];
  return (<svg viewBox={etroit ? "0 -64 680 524" : "0 -24 680 484"} role="img" width="100%" style={cadre()}
    aria-label={`Circuit : une pile, un interrupteur ${ferme ? 'fermé' : 'ouvert'}, une lampe ${ferme ? 'allumée' : 'éteinte'}. La loupe montre l’intérieur du fil : des ions fixes et des électrons libres${ferme ? ' qui avancent tous dans le même sens' : ' agités en tous sens'}.`}>
    <Defs/><Table h={484}/><Cable pts={fil}/>
    <g {...bouton(on.pile, 'Retourner la pile')}><rect x="96" y="44" width="148" height="80" fill="transparent"/><Pile x={170} y={84} sens={sens}/>{invite === 'pile' && <rect className="xa-pulse" x="98" y="50" width="144" height="68" rx="14" fill="none" stroke={ORANGE} strokeWidth="4"/>}</g>
    <g {...bouton(on.inter, ferme ? 'Ouvrir l’interrupteur' : 'Fermer l’interrupteur', ferme)}><rect x="298" y="26" width="116" height="92" fill="transparent"/><Interrupteur x={350} y={84} ferme={ferme}/>{invite === 'inter' && <circle className="xa-pulse" cx="376" cy="48" r="24" fill="none" stroke={ORANGE} strokeWidth="4"/>}</g>
    <Ampoule x={520} y={84} ecl={ferme ? Math.min(1, 0.35 + 0.5 * I) : 0}/>
    {/* loupe */}
    <path d={`M${LX + 96},${LY + 96} l62,58`} stroke="#334155" strokeWidth="24" strokeLinecap="round"/><path d={`M${LX + 100},${LY + 98} l56,52`} stroke="#64748b" strokeWidth="6" strokeLinecap="round"/>
    <clipPath id="dc2-loupe"><circle cx={LX} cy={LY} r={LR}/></clipPath>
    <circle cx={LX} cy={LY} r={LR} fill="#eef6ff"/>
    <g clipPath="url(#dc2-loupe)">
      <rect x={LX - LR} y={LY - h / 2} width={2 * LR} height={h} fill="url(#dc2-cuivre)" stroke="#9a5a2c" strokeWidth="2.5"/>
      {ions.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="16" fill="#c98a5a" stroke="#8a4b1f" strokeWidth="1.6"/><path d={`M${x - 7},${y} h14 M${x},${y - 7} v14`} stroke="#fff" strokeWidth="3.2"/></g>)}
      {elec.map(([x, y, j]) => <Electron key={j} x={x} y={y} r={repere && j === mid ? 12 : 9} c={repere && j === mid ? '#be185d' : BLEU}/>)}
    </g>
    <circle cx={LX} cy={LY} r={LR} fill="none" stroke="#334155" strokeWidth="9"/><path d={`M${LX - 100},${LY - 62} A118,118 0 0 1 ${LX - 40},${LY - 110}`} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.7"/>
    {sensVisibles && ferme && <><Fl x1={sens > 0 ? 192 : 92} x2={sens > 0 ? 92 : 192} y={LY - 34} c={ORANGE}/><Txt x={142} y={LY - 54} c={ORANGE}>courant I</Txt><Fl x1={sens > 0 ? 490 : 590} x2={sens > 0 ? 590 : 490} y={LY - 34} c={BLEU}/><Txt x={540} y={LY - 54} c={BLEU}>électrons</Txt></>}
    {legende && <g><Electron x={26} y={388}/><Txt x={42} y={395} a="start">électron libre</Txt><circle cx="28" cy="426" r="13" fill="#c98a5a" stroke="#8a4b1f" strokeWidth="1.6"/><path d="M22,426 h12 M28,420 v12" stroke="#fff" strokeWidth="2.8"/><Txt x={48} y={433} a="start">ion cuivre</Txt></g>}
    {note && note.map((l, i) => <Txt key={l} x={664} y={338 + 25 * i} a="end" c="#be185d" s={20}>{l}</Txt>)}
  </svg>);
}

// ══════════ 2. Dans une solution ══════════
// pincees : 0 à 3 pincées de sel (eau pure : pas d'ions en quantité notable, lampe éteinte) ; on.sel() ; noms : flèches et légendes des deux sortes d'ions
const IONS = (() => { let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, l = [];
  for (let essai = 0; l.length < 18 && essai < 4000; essai++) { const p = [rnd() * 170, 250 + rnd() * 118]; if (l.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 33)) l.push(p); } return l.map((p, k) => ({ x: p[0], y: p[1], cat: k % 2 === 0, a: rnd() * 6 })); })();
const NB_IONS = [0, 6, 12, 18];
export function SceneSolution({ t, etroit, pincees, sens = 1, on = {}, invite, noms }) {
  const actif = pincees > 0, d = useDerive(actif ? 18 + 5 * pincees : 0), n = Math.min(NB_IONS[pincees], IONS.length), ecl = [0, 0.4, 0.7, 1][pincees], xg = 236, L = 208;
  const bain = sens > 0 ? ['−', '+'] : ['+', '−'], versG = sens > 0 ? 'cat' : 'an';
  const fG = [[186, 56], [xg - 12, 56], [xg - 12, 190]], fL = [[xg + L + 12, 190], [xg + L + 12, 76], [610, 76], [610, 16], [120, 16], [120, 34]];
  return (<svg viewBox={etroit ? "0 -64 680 524" : "0 -24 680 484"} role="img" width="100%" style={cadre()}
    aria-label={`Un bécher ${actif ? 'd’eau salée' : 'd’eau pure'} dans un circuit avec une lampe ${actif ? 'allumée' : 'éteinte'}.${actif ? ' Les ions positifs vont vers l’électrode reliée à la borne −, les ions négatifs vers l’électrode reliée à la borne +.' : ''}`}>
    <Defs/><Table h={484}/><Cable pts={fG}/><Cable pts={fL}/>
    {actif && [[fG, sens], [fL, sens]].map(([p, s], i) => pointsSurFil(p, s, d * 0.7, 30).map(([x, y], j) => <circle key={`${i}-${j}`} cx={x} cy={y} r="5" fill="#93c5fd" stroke={BLEU} strokeWidth="1.6"/>))}
    <Ampoule x={540} y={76} ecl={ecl}/>
    <g filter="url(#dc2-ombre)"><rect x="60" y="32" width="126" height="78" rx="10" fill="#e2e8f0" stroke="#64748b" strokeWidth="2"/></g><Txt x={123} y={100} s={20} nu>générateur</Txt>
    <Txt x={172} y={66} s={28} c={sens > 0 ? BLEU : '#b91c1c'} nu>{bain[0]}</Txt><Txt x={104} y={62} s={28} c={sens > 0 ? '#b91c1c' : BLEU} nu>{bain[1]}</Txt>
    {/* bécher */}
    <path d="M176,176 V386 Q176,404 194,404 H486 Q504,404 504,386 V176" fill="#f8fdff" fillOpacity="0.75" stroke="none"/>
    <path d="M180,226 H500 V384 Q500,400 484,400 H196 Q180,400 180,384 Z" fill={actif ? '#bfe3f7' : '#d8f0fc'}/><ellipse cx="340" cy="226" rx="160" ry="9" fill="#e6f6fd" stroke="#7cc4e6" strokeWidth="1.6"/>
    {[xg - 20, xg + L + 4].map(x => <g key={x}><rect x={x} y="180" width="16" height="196" rx="3" fill="#6b7280" stroke="#374151" strokeWidth="1.6"/><rect x={x + 3} y="184" width="3.5" height="188" fill="#d1d5db" opacity="0.8"/></g>)}
    {IONS.slice(0, n).map((o, k) => { const s = (o.cat ? -1 : 1) * sens, x = ((o.x * L / 170 + s * d) % L + L) % L, bord = Math.min(1, x / 16, (L - x) / 16), c = o.cat ? '#b91c1c' : BLEU;
      return <g key={k} opacity={Math.max(0, bord)} transform={`translate(${xg + x + 3 * Math.sin(t * 4 + o.a)} ${o.y + 3 * Math.cos(t * 5 + o.a)})`}><circle r="15.5" fill={o.cat ? '#fee2e2' : '#dbeafe'} stroke={c} strokeWidth="2.2"/><text y="7" textAnchor="middle" fontSize="22" fontWeight="800" fill={c}>{o.cat ? '+' : '−'}</text></g>; })}
    <path d="M168,176 Q176,176 176,186 V386 Q176,404 194,404 H486 Q504,404 504,386 V186 Q504,176 512,176" fill="none" stroke="#64748b" strokeWidth="4"/><path d="M190,240 V370" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.6"/>
    <Txt x={150} y={352} c={sens > 0 ? BLEU : '#b91c1c'} s={34}>{bain[0]}</Txt><Txt x={534} y={352} c={sens > 0 ? '#b91c1c' : BLEU} s={34}>{bain[1]}</Txt>
    {/* salière */}
    <g {...bouton(on.sel, 'Verser une pincée de sel')}><rect x="298" y="96" width="92" height="116" fill="transparent"/>
      <g key={pincees} className={pincees ? 'dc2-verse' : undefined} transform="translate(342 138)"><g transform="rotate(155)"><path d="M-19,-22 H19 L24,30 H-24 Z" fill="#f8fafc" stroke="#64748b" strokeWidth="2.2"/><path d="M-19,-22 Q0,-44 19,-22 Z" fill="#94a3b8" stroke="#475569" strokeWidth="2"/><circle cx="-7" cy="-28" r="1.8" fill={ENCRE}/><circle cx="7" cy="-28" r="1.8" fill={ENCRE}/><circle cy="-32" r="1.8" fill={ENCRE}/></g></g>
      <text x="340" y="146" textAnchor="middle" fontSize="19" fontWeight="800" fill={GRIS}>sel</text>
      {invite === 'sel' && <circle className="xa-pulse" cx="342" cy="138" r="42" fill="none" stroke={ORANGE} strokeWidth="4"/>}</g>
    {noms && actif ? <><Txt x={18} y={444} a="start" c="#b91c1c">cations (+) {versG === 'cat' ? '←' : '→'}</Txt><Txt x={662} y={444} a="end" c={BLEU}>{versG === 'cat' ? '→' : '←'} anions (−)</Txt></> : <Txt x={340} y={440}>{actif ? 'eau salée' : 'eau pure'}</Txt>}
  </svg>);
}

// ══════════ 3. Compter les charges ══════════
// s : durée depuis la fermeture (s) ou null ; D : durée totale (s) ; txtT, txtQ : affichages imposés (défis, étapes sans comptage)
const XC = 430, ECART = 20;
export function SceneCompteur({ t, etroit, I, s, D, lancer, invite, txtT, txtQ, comptes = true }) {
  const tm = s === null ? 0 : Math.min(s, D), phi = I * tm / M.PAQUET, n = M.paquets(I, tm), marche = s !== null && s < D, pts = [];
  for (let k = Math.floor(phi - 13); k <= phi + 23; k++) { const x = XC + (phi - k + 0.5) * ECART; if (x > -14 && x < 694) pts.push([k, x, 214 + ((k % 3) + 3) % 3 * 32 - 32 + 2.5 * Math.sin(t * 7 + k * 2)]); }
  return (<svg viewBox={etroit ? "0 -62 680 400" : "0 -4 680 342"} role="img" width="100%" style={cadre()}
    aria-label={`Un fil traversé par des charges. Un compteur mesure la charge qui passe à travers une section du fil.${s === null || txtQ ? '' : ` Charge comptée : ${nbf(n * M.PAQUET, 1)} coulombs en ${nbf(tm, 1)} secondes.`}`}>
    <Defs/><Table y0={0} h={342}/>
    {/* interrupteur minuté */}
    <g {...bouton(lancer, `Fermer l’interrupteur pendant ${D} secondes`)}><rect x="22" y="18" width="250" height="88" rx="14" fill="#334155" stroke={ENCRE} strokeWidth="2" filter="url(#dc2-ombre)"/><rect x="36" y="32" width="138" height="60" rx="6" fill="#0f172a"/><text x="105" y="72" textAnchor="middle" fontSize="28" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#4ade80">{txtT || `${nbf(tm, 1)}${NB}s`}</text>
      {lancer && <><circle cx="222" cy="62" r="29" fill="#94a3b8"/><circle cx="222" cy="62" r="23" fill={marche ? '#7f1d1d' : '#dc2626'} stroke="#7f1d1d" strokeWidth="2"/><path d="M215,50 L233,62 L215,74 Z" fill="#fff"/></>}{!lancer && <path d="M222,44 V62 L236,70 M222,34 a28,28 0 1 0 0.1,0" stroke="#e2e8f0" strokeWidth="5" fill="none" strokeLinecap="round"/>}
      {invite && <circle className="xa-pulse" cx="222" cy="62" r="33" fill="none" stroke={ORANGE} strokeWidth="4.5"/>}</g>
    {/* fil */}
    <rect x="-20" y="152" width="720" height="124" fill="url(#dc2-cuivre)" stroke="#9a5a2c" strokeWidth="2.5"/>
    <ellipse cx={XC} cy="214" rx="17" ry="62" fill="#fff" fillOpacity="0.55" stroke={ORANGE} strokeWidth="3.6" strokeDasharray="9 6"/>
    {pts.map(([k, x, y]) => <Electron key={k} x={x} y={y} r={11} c={comptes && k >= 1 && x > XC ? ORANGE : BLEU}/>)}
    <path d={`M${XC},106 V150 M${XC},278 V290`} stroke={ENCRE} strokeWidth="7"/>
    <g filter="url(#dc2-ombre)"><rect x={XC - 104} y="18" width="208" height="88" rx="14" fill={ORANGE} stroke={ENCRE} strokeWidth="2"/></g><rect x={XC - 92} y="42" width="184" height="54" rx="6" fill="#0f172a"/><text x={XC} y="80" textAnchor="middle" fontSize="28" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#fdba74">{txtQ || `${nbf(n * M.PAQUET, 1)}${NB}C`}</text><Txt x={XC} y={37} s={17} c="#fff" nu>charge passée</Txt>
    <Txt x={XC} y={318} c={ORANGE}>section du fil</Txt>
    <g><Electron x={30} y={311} r={11}/><Txt x={50} y={318} a="start">= {nbf(M.PAQUET, 1)}{NB}C</Txt></g>
  </svg>);
}
// Charge passée en fonction du temps : une droite par intensité, de pente I
export function GrapheCharge({ courbes, D, Qmax = 30 }) {
  const X = v => 50 + v / 10 * 272, Y = v => 196 - v / Qmax * 166, COUL = [ORANGE, '#0369a1', VERT, '#7e22ce'];
  return <svg viewBox="0 -26 340 272" role="img" aria-label={`Charge passée en fonction du temps : ${courbes.map(c => `${nbf(c.I, 1)} ampère`).join(', ') || 'aucune mesure'}.`} style={{ width: '100%', maxWidth: 420, display: 'block', margin: '0 auto' }}>
    {[0, 2, 4, 6, 8, 10].map(v => <g key={v}><path d={`M${X(v)},30 V196`} stroke="#cbd5e1"/><text x={X(v)} y="214" textAnchor="middle" fontSize="15" fill={ENCRE}>{v}</text></g>)}{[0, 10, 20, 30].map(v => <g key={v}><path d={`M50,${Y(v)} H322`} stroke="#cbd5e1"/><text x="43" y={Y(v) + 5} textAnchor="end" fontSize="15" fill={ENCRE}>{v}</text></g>)}
    <path d="M50,24 V196 H326" fill="none" stroke={ENCRE} strokeWidth="2"/><text x="58" y="18" fontSize="15" fontWeight="800" fill={ORANGE}>Q (C)</text><text x="326" y="238" textAnchor="end" fontSize="15" fontWeight="800" fill={ENCRE}>temps (s)</text>
    {courbes.map((c, i) => { const tm = Math.min(c.t ?? D, 10); return <g key={i}><path d={`M${X(0)},${Y(0)} L${X(tm)},${Y(c.I * tm)}`} stroke={COUL[c.n % 4]} strokeWidth="3.4" strokeLinecap="round"/>{tm > 1 && <text x={X(tm) - 6} y={Y(c.I * tm) - 7} textAnchor="end" fontSize="14.5" fontWeight="800" fill={COUL[c.n % 4]} {...lisible} strokeWidth="4">{nbf(c.I, 1)}{NB}A</text>}</g>; })}</svg>;
}

// ══════════ 4. Le téléphone et sa batterie ══════════
// h : heures écoulées ; T : autonomie (h) ; txtI, txtH : textes affichés (null : rien)
export function SceneTelephone({ t, etroit, mAh, use, h = 0, T = 1, lancer, invite, txtI, txtH }) {
  const p = Math.max(0, 1 - h / T), vide = p < 0.001, coul = p > 0.5 ? '#22c55e' : p > 0.2 ? '#f59e0b' : '#ef4444', d = useDerive(txtI && !vide ? 46 : 0), hB = 196 * p;
  return (<svg viewBox={etroit ? "0 -40 680 392" : "0 -4 680 356"} role="img" width="100%" style={cadre()} aria-label={`Une batterie de ${mAh} milliampères-heures alimente un téléphone. Charge restante : ${Math.round(100 * p)} %.`}>
    <Defs/><Table y0={0} h={356}/>
    <Cable pts={[[132, 58], [132, 26], [470, 26]]}/><Cable pts={[[132, 296], [132, 326], [470, 326]]}/>
    {txtI && !vide && [[[132, 58], [132, 26], [470, 26]], [[470, 326], [132, 326], [132, 296]]].map((pts, i) => pointsSurFil(pts, 1, d, 32).map(([x, y], j) => <circle key={`${i}-${j}`} cx={x} cy={y} r="5" fill="#fdba74" stroke={ORANGE} strokeWidth="1.6"/>))}
    <g filter="url(#dc2-ombre)"><rect x="108" y="44" width="48" height="16" rx="4" fill="#94a3b8" stroke="#475569" strokeWidth="2"/><rect x="52" y="58" width="160" height="238" rx="18" fill="#1e293b" stroke={ENCRE} strokeWidth="2"/></g>
    <rect x="66" y="80" width="132" height="200" rx="10" fill="#334155"/><rect x="68" y={278 - hB} width="128" height={hB} rx="8" fill={coul}/>{hB > 14 && <path d={`M68,${280 - hB + 6} q16,${5 * Math.sin(t * 2)} 32,0 t32,0 t32,0 t32,0`} stroke="#fff" strokeWidth="2.5" fill="none" opacity="0.6"/>}
    <Txt x={176} y={104} s={26} c="#fff" nu>+</Txt><Txt x={176} y={270} s={26} c="#fff" nu>−</Txt>
    <rect x="72" y="150" width="120" height="62" rx="8" fill="#fff" fillOpacity="0.94"/><Txt x={132} y={178} s={24} nu>{M.entier(mAh)}</Txt><Txt x={132} y={202} s={20} nu>mA·h</Txt>
    {txtI && <><Fl x1={262} x2={372} y={64} c={ORANGE}/><Txt x={317} y={98} c={ORANGE} s={22}>{txtI}</Txt></>}
    {(txtH || lancer) && <g {...bouton(lancer, 'Faire passer le temps')}><rect x="244" y="146" width="146" height="92" fill="transparent"/><rect x="246" y="148" width="142" height={lancer ? 90 : 56} rx="10" fill="#0f172a" stroke="#475569" strokeWidth="2"/><text x="317" y="185" textAnchor="middle" fontSize="27" fontWeight="800" fontFamily="ui-monospace, monospace" fill="#4ade80">{txtH}</text>{lancer && <text x="317" y="224" textAnchor="middle" fontSize="18" fontWeight="800" fill="#e2e8f0">▶ temps</text>}{invite && <rect className="xa-pulse" x="240" y="142" width="154" height="102" rx="14" fill="none" stroke={ORANGE} strokeWidth="4.5"/>}</g>}
    {/* téléphone */}
    <g filter="url(#dc2-ombre)"><rect x="440" y="6" width="176" height="336" rx="24" fill="#111827" stroke="#475569" strokeWidth="3"/></g><rect x="451" y="20" width="154" height="308" rx="14" fill={vide ? '#020617' : { veille: '#1e1b4b', musique: '#134e4a', video: '#0c4a6e', jeu: '#4c1d95' }[use]}/><rect x="500" y="26" width="56" height="9" rx="4.5" fill="#020617"/>
    {vide ? <g><rect x="488" y="146" width="72" height="38" rx="6" fill="none" stroke="#ef4444" strokeWidth="5"/><rect x="562" y="157" width="7" height="16" fill="#ef4444"/><rect x="494" y="152" width="9" height="26" fill="#ef4444"/></g>
      : use === 'veille' ? <g><path d="M538,120 a34,34 0 1 0 26,46 a28,28 0 0 1 -26,-46 z" fill="#fde68a"/><circle cx="488" cy="96" r="3" fill="#fff"/><circle cx="572" cy="232" r="3" fill="#fff"/><circle cx="492" cy="226" r="2.5" fill="#fff"/></g>
        : use === 'musique' ? <g>{Array.from({ length: 7 }, (_, i) => { const k = 26 + 40 * Math.abs(Math.sin(t * (2.2 + 0.4 * i) + i)); return <rect key={i} x={472 + 17 * i} y={240 - k} width="11" height={k} rx="4" fill="#5eead4"/>; })}<path d="M508,150 V92 l44,-10 V138" stroke="#fff" strokeWidth="6" fill="none"/><ellipse cx="499" cy="151" rx="12" ry="9" fill="#fff"/><ellipse cx="543" cy="139" rx="12" ry="9" fill="#fff"/></g>
          : use === 'video' ? <g><rect x="462" y="112" width="132" height="92" rx="8" fill="#e0f2fe"/><path d="M462,196 L500,150 L528,184 L548,164 L594,204 H470 Q462,204 462,196 Z" fill="#38bdf8"/><circle cx={480 + 14 * ((t * 0.7) % 6)} cy="132" r="10" fill="#fbbf24"/><path d="M516,140 L546,158 L516,176 Z" fill={ENCRE} opacity="0.85"/><path d="M464,226 H592" stroke="#64748b" strokeWidth="6" strokeLinecap="round"/><path d={`M464,226 h${128 * ((t * 0.05) % 1)}`} stroke="#ef4444" strokeWidth="6" strokeLinecap="round"/></g>
            : <g><path d={`M462,238 h132 M${478 + 10 * Math.sin(t * 2)},238 l22,-46 l22,46 z`} fill="#c4b5fd" stroke="#ede9fe" strokeWidth="3"/><circle cx={560} cy={150 + 22 * Math.sin(t * 3)} r="16" fill="#f472b6"/><path d={`M${490 + 8 * Math.cos(t * 2.4)},120 l12,8 l-3,-14 l10,-9 l-14,-1 l-5,-13 l-5,13 l-14,1 l10,9 l-3,14 z`} fill="#fde047"/></g>}
    {!vide && <Txt x={528} y={304} s={20} c="#fff" nu>{Math.round(100 * p)}{NB}%</Txt>}
  </svg>);
}
export const StyleDebit = () => <style>{`.dc2-clic { cursor: pointer; outline: none; } .dc2-clic:focus-visible > rect:first-child { stroke: #0f172a; stroke-width: 3; }
.dc2-verse { animation: dc2-v .5s ease; } @keyframes dc2-v { 30% { translate: 0 10px; } 60% { translate: 0 0; } 80% { translate: 0 8px; } } @media (prefers-reduced-motion: reduce) { .dc2-verse { animation: none; } }`}</style>;
