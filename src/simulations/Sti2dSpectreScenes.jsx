// Scènes, cartes et schémas d'exercice de la simulation 474 « Spectre d'un signal périodique : fondamental, harmoniques et timbre » (Tle STI2D).
// L'analyseur, le haut-parleur et l'écoute sont dans Sti2dSonCommun.jsx (communs aux simulations de son de STI2D).
import { useId, useRef } from "react";
import { KIT } from "../commun";
import { useEtroit } from "./exploAnim";
import { Analyseur, HautParleur, Air, COUL_RANG } from "./Sti2dSonCommun";
import * as M from "./sti2dSpectreModele";

const { NB } = M;
export const ORANGE = '#c2410c', BLEU = '#0369a1', VERT = '#15803d', ROUGE = '#dc2626', VIOLET = '#6d28d9', ENCRE = '#0f172a', GRIS = '#475569';
const lisible = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
const SVG = { width: '100%', display: 'block', margin: '0 auto', borderRadius: 14 };
const haut = etroit => (etroit ? 42 : 0);                          // téléphone : place des boutons « agrandir » et « Replier »

// ══════════ 1. Le synthétiseur, le haut-parleur en coupe et l'air ══════════
const BLANCHES = M.TOUCHES.filter(t => !t.noire), LT = 31;
const xBlanche = f => 14 + LT * BLANCHES.findIndex(t => t.f === f);
const xNoire = f => { const i = M.TOUCHES.findIndex(t => t.f === f); return xBlanche(M.TOUCHES[i - 1].f) + LT - 9; };
// f : mouvement de la membrane (−1 à 1) selon le temps en secondes de signal ; t : instant (s) ; touche : fréquence de la touche enfoncée ; jouer(f) rend le clavier cliquable
export function SceneSynthe({ f, t, touche, etroit, jouer, invite = false, legende = true, maxWidth = 540 }) {
  const id = useId().replace(/:/g, ''), H = 204;
  const nom = (M.TOUCHES.find(k => k.f === touche) || {}).nom;
  const bouton = k => (jouer ? { role: 'button', tabIndex: 0, 'aria-label': `Jouer la note ${k.nom}`, 'aria-pressed': k.f === touche, 'data-touche': k.f, style: { cursor: 'pointer', outline: 'none' }, className: 'sp-touche',
    onClick: ev => { ev.stopPropagation(); jouer(k.f); }, onKeyDown: ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); jouer(k.f); } } } : {});
  const xb = nom && (M.TOUCHES.find(k => k.f === touche).noire ? xNoire(touche) + 9 : xBlanche(touche) + LT / 2);
  return (
    <svg viewBox={`0 ${-haut(etroit)} 540 ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth }} aria-label={`Un synthétiseur dont la touche ${nom || ''} est enfoncée, relié à un haut-parleur vu en coupe. Sa membrane vibre et pousse l’air. Mouvement très ralenti.`}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dbeafe"/><stop offset="1" stopColor="#f8fafc"/></linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#334155"/><stop offset="1" stopColor="#0f172a"/></linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e2e8f0"/><stop offset="0.12" stopColor="#ffffff"/><stop offset="1" stopColor="#f1f5f9"/></linearGradient>
      </defs>
      <rect y={-haut(etroit)} width="540" height={H + haut(etroit)} fill={`url(#${id}f)`}/>
      <ellipse cx="138" cy="192" rx="136" ry="6" fill="#0f172a" opacity="0.14"/><ellipse cx="352" cy="194" rx="58" ry="5" fill="#0f172a" opacity="0.14"/>
      {/* câble */}
      <path d="M262,48 C286,40 284,150 304,140" fill="none" stroke="#1e293b" strokeWidth="4.5" strokeLinecap="round"/>
      {/* corps du synthétiseur */}
      <rect x="4" y="22" width="268" height="166" rx="12" fill={`url(#${id}s)`} stroke="#020617" strokeWidth="1.5"/>
      <rect x="16" y="33" width="86" height="34" rx="5" fill="#0e2836" stroke="#64748b"/>
      <polyline points={Array.from({ length: 41 }, (_, i) => `${19 + i * 2},${(50 - 12 * f(t + i / 40 * 2 / touche)).toFixed(1)}`).join(' ')} fill="none" stroke="#facc15" strokeWidth="2.2"/>
      {[126, 158, 190].map((x, i) => <g key={x}><circle cx={x} cy="51" r="11" fill="#64748b"/><circle cx={x} cy="50" r="9.5" fill="#cbd5e1"/><path d={`M${x},50 l${[-5, 1, 6][i]},${[-6, -8, -5][i]}`} stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round"/></g>)}
      {[218, 232, 246].map(x => <rect key={x} x={x} y="36" width="6" height="28" rx="3" fill="#475569"/>)}{[[218, 44], [232, 52], [246, 40]].map(([x, y]) => <rect key={x} x={x - 3} y={y} width="12" height="7" rx="2" fill="#fb923c"/>)}
      {/* clavier */}
      {BLANCHES.map(k => { const a = k.f === touche, x = xBlanche(k.f); return <g key={k.f} {...bouton(k)}>
        <rect x={x} y="78" width={LT - 1.5} height={a ? 103 : 100} rx="3" fill={a ? '#fdba74' : `url(#${id}t)`} stroke="#334155" strokeWidth="1.2"/>
        {!a && <rect x={x + 1} y="172" width={LT - 3.5} height="6" rx="2" fill="#cbd5e1"/>}{a && <path d={`M${x + 1},79 h${LT - 3.5}`} stroke="#7c2d12" strokeWidth="4" opacity="0.5"/>}</g>; })}
      {M.TOUCHES.filter(k => k.noire).map(k => { const a = k.f === touche, x = xNoire(k.f); return <g key={k.f} {...bouton(k)}><rect x={x} y="78" width="18" height={a ? 64 : 60} rx="2.5" fill={a ? '#ea580c' : '#0f172a'} stroke="#020617"/>{!a && <rect x={x + 3} y="80" width="12" height="50" rx="2" fill="#334155"/>}</g>; })}
      {invite && <circle cx={xBlanche(392) + LT / 2} cy="156" r="13" fill="#fb7185" className="fo-pulse" opacity="0.5" pointerEvents="none"/>}
      {nom && <text x={xb} y="164" textAnchor="middle" fontSize="16" fontWeight="800" fill={ENCRE} {...lisible}>{nom}</text>}
      {/* haut-parleur et air */}
      <g transform="translate(302 40)"><HautParleur dep={f(t)}/></g>
      <Air f={f} t={t} x0={414} x1={522} y0={52} y1={178} retard={1.1 / 250}/>
      {legende && <g fontSize="16" fontWeight="800" fill={ENCRE} {...lisible}>
        <text x="352" y="26" textAnchor="middle">haut-parleur (coupe)</text><text x="486" y="26" textAnchor="middle">air</text></g>}
    </svg>);
}

// ══════════ 2. L'appel téléphonique : le spectre envoyé et le spectre reçu ══════════
export function SceneTelephone({ s, recu, t, etroit }) {
  const id = useId().replace(/:/g, ''), H = 178, k = (t % 2.4) / 2.4;
  const mini = (x, son, inconnu) => <g>
    <rect x={x} y="8" width="116" height="162" rx="16" fill="#0f172a" stroke="#475569" strokeWidth="2"/><rect x={x + 8} y="26" width="100" height="122" rx="5" fill={`url(#${id}e)`}/><rect x={x + 42} y="15" width="32" height="5" rx="2.5" fill="#475569"/><circle cx={x + 58} cy="159" r="6" fill="none" stroke="#64748b" strokeWidth="2"/>
    <path d={`M${x + 16},134 H${x + 102}`} stroke="#cbd5e1" strokeWidth="1.8"/>
    {inconnu ? <text x={x + 58} y="102" textAnchor="middle" fontSize="44" fontWeight="800" fill="#fdba74">?</text>
      : s.a.map((a, i) => { const p = son.a[i] > 0, h = a * 72, xx = x + 26 + i * 16; return <rect key={i} x={xx - 3} y={134 - h} width="7" height={h} fill={p ? COUL_RANG[i + 1] : 'none'} stroke={p ? 'none' : COUL_RANG[i + 1]} strokeWidth="1.5" strokeDasharray={p ? undefined : '3 3'}/>; })}
    <text x={x + 58} y="46" textAnchor="middle" fontSize="15.5" fontWeight="800" fill="#f8fafc">{x < 200 ? 'envoyé' : 'reçu'}</text></g>;
  return (
    <svg viewBox={`0 ${-haut(etroit)} 460 ${H + haut(etroit)}`} role="img" style={{ ...SVG, maxWidth: 540, background: '#e0f2fe' }} aria-label={`Un appel téléphonique. À gauche, le spectre envoyé : cinq raies. À droite, le spectre reçu${recu ? ` : ${M.raies(recu).length} raies, la première a disparu` : ' : inconnu'}.`}>
      <defs><linearGradient id={`${id}e`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e40af"/><stop offset="1" stopColor="#172554"/></linearGradient></defs>
      {/* antenne-relais */}
      <path d="M230,58 L210,170 M230,58 L250,170 M221,108 H239 M216,136 H244 M221,108 L244,136 M239,108 L216,136 M216,136 L250,170 M244,136 L210,170" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round"/><rect x="222" y="44" width="5" height="22" rx="2" fill="#64748b"/><rect x="233" y="44" width="5" height="22" rx="2" fill="#64748b"/>
      {[0, 1, 2].map(i => { const p = (k + i / 3) % 1, gauche = p < 0.5, q = gauche ? p * 2 : p * 2 - 1, x = gauche ? 142 + q * 72 : 246 + q * 72, y = gauche ? 84 - q * 32 : 52 + q * 32; return <g key={i} opacity={0.35 + 0.65 * Math.sin(Math.PI * q)}><circle cx={x} cy={y} r="6.5" fill="#ea580c" stroke="#fff" strokeWidth="2"/></g>; })}
      <text x="230" y="30" textAnchor="middle" fontSize="16" fontWeight="800" fill={ENCRE} {...lisible}>réseau</text>
      {mini(14, s, false)}{mini(330, recu, !recu)}
    </svg>);
}

// ═════════════════════ SCHÉMAS DES CARTES « À RETENIR » ═════════════════════
const Carte = ({ label, h = 150, children }) => <svg viewBox={`0 0 300 ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>{children}</svg>;
const txt = (x, y, t, c = ENCRE, s = 14, anc = 'middle') => <text key={`${x}-${y}`} x={x} y={y} textAnchor={anc} fontSize={s} fontWeight="800" fill={c} {...lisible}>{t}</text>;
const courbe = (s, x0, w, y, k, periodes = 2) => Array.from({ length: 81 }, (_, i) => `${(x0 + w * i / 80).toFixed(1)},${(y - k * M.u(s, periodes * i / 80 / s.f1)).toFixed(1)}`).join(' ');
const ligne = (pts, c, ep = 3) => <polyline points={pts} fill="none" stroke={c} strokeWidth={ep} strokeLinejoin="round"/>;
const barre = (x, y, h, c) => <rect key={x} x={x - 4} y={y - h} width="8" height={h} rx="1.5" fill={c}/>;
const S3 = M.son(250, [1, 0.5]);
export const SvgCarteSomme = () => (
  <Carte label="Un signal périodique est la somme de son fondamental, sinusoïde de même période, et d’harmoniques plus rapides." h={112}>
    {[[6, S3, ENCRE, 'signal'], [112, M.son(250, [1]), '#b45309', 'fondamental'], [216, M.son(250, [0, 0.5]), BLEU, 'harmonique']].map(([x, s, c, n]) => <g key={x}><path d={`M${x},46 h78`} stroke="#94a3b8" strokeWidth="1.5"/>{ligne(courbe(s, x, 76, 46, 24), c)}{txt(x + 38, 100, n, c, 13.5)}</g>)}
    {txt(97, 51, '=', ENCRE, 20)}{txt(202, 51, '+', ENCRE, 20)}
  </Carte>);
export const SvgCarteRangs = () => (
  <Carte label="Spectre : raies régulièrement espacées aux fréquences f, 2f, 3f et 4f ; la première est le fondamental." h={138}>
    <path d="M28,10 V106 H290 M283,101 l8,5 l-8,5" fill="none" stroke={ENCRE} strokeWidth="2"/>
    {[70, 46, 32, 18].map((h, i) => barre(80 + i * 52, 106, h, ['#b45309', BLEU, BLEU, BLEU][i]))}
    {['f', '2f', '3f', '4f'].map((n, i) => txt(80 + i * 52, 126, n, i ? BLEU : '#b45309', 16))}
    {txt(88, 26, 'fondamental', '#b45309', 14)}{txt(204, 52, 'harmoniques', BLEU, 14)}
  </Carte>);
export const SvgCarteLire = () => (
  <Carte label="Lire un spectre : la position d’une raie donne une fréquence, sa hauteur une amplitude ; la raie à 0 Hz est la composante continue." h={146}>
    <path d="M52,12 V108 H290 M283,103 l8,5 l-8,5 M47,20 l5,-8 l5,8" fill="none" stroke={ENCRE} strokeWidth="2"/>
    {barre(57, 108, 78, ORANGE)}{barre(150, 108, 56, BLEU)}{barre(236, 108, 28, BLEU)}
    <path d="M150,52 H56" stroke={VERT} strokeWidth="2" strokeDasharray="5 4"/>{txt(172, 44, 'amplitude', VERT, 14)}
    <path d="M150,110 v10" stroke={VIOLET} strokeWidth="2.4"/>{txt(150, 136, 'fréquence', VIOLET, 14)}{txt(57, 128, '0 Hz', ORANGE, 14)}{txt(68, 24, 'continue', ORANGE, 14, 'start')}
  </Carte>);
export const SvgCarteTimbre = () => (
  <Carte label="Hauteur : fréquence du fondamental. Timbre : nombre et amplitudes des harmoniques." h={150}>
    {[[8, 'autre hauteur', [[28, 50], [66, 28], [104, 14]], '#b45309'], [160, 'autre timbre', [[20, 26], [39, 50], [58, 34], [77, 18]], BLEU]].map(([x, n, l, c]) => <g key={x}><path d={`M${x},116 h130`} stroke={ENCRE} strokeWidth="2"/>
      {[[20, 50], [39, 28], [58, 14]].map(([a, h]) => <rect key={a} x={x + a - 7} y={116 - h} width="5" height={h} fill="#94a3b8"/>)}{l.map(([a, h]) => <rect key={a} x={x + a} y={116 - h} width="6" height={h} fill={c}/>)}{txt(x + 65, 138, n, c, 15)}</g>)}
    {txt(100, 26, 'raies écartées', '#b45309', 14)}{txt(225, 26, 'hauteurs changées', BLEU, 14)}{txt(225, 44, 'mêmes positions', BLEU, 13)}
  </Carte>);
export const SvgCarteFormes = () => (
  <Carte label="Deux signaux de formes différentes peuvent avoir le même spectre d’amplitude." h={126}>
    {[[12, M.AVANCE.map(() => 0)], [72, M.AVANCE]].map(([y, av], i) => <g key={y}><path d={`M8,${y + 22} h110`} stroke="#94a3b8" strokeWidth="1.4"/>{ligne(courbe({ ...M.son(250, [1, 0.8]), av }, 8, 108, y + 22, 13), i ? VIOLET : BLEU)}<path d={`M126,${y + 22} L154,${i ? 74 : 52} m-10,${i ? 1 : -5} l10,${i ? -1 : 5} l-7,${i ? 8 : -9}`} fill="none" stroke={ENCRE} strokeWidth="2"/></g>)}
    <path d="M168,24 V92 H288" fill="none" stroke={ENCRE} strokeWidth="2"/>{barre(204, 92, 56, VERT)}{barre(246, 92, 44, VERT)}{txt(228, 114, 'un seul spectre', VERT, 14.5)}
  </Carte>);
export const SvgCarteTransmettre = () => (
  <Carte label="Pour transmettre un signal, l’intervalle de fréquences doit contenir toutes les raies utiles, de la plus basse à la plus haute." h={136}>
    <rect x="58" y="22" width="178" height="82" fill={VERT} opacity="0.18"/><path d="M58,22 V104 M236,22 V104" stroke={VERT} strokeWidth="2.4" strokeDasharray="6 4"/>
    <path d="M20,104 H290 M283,99 l8,5 l-8,5" fill="none" stroke={ENCRE} strokeWidth="2"/>
    {[62, 42, 28, 16].map((h, i) => barre(72 + i * 50, 104, h, BLEU))}{txt(147, 16, 'intervalle à transmettre', VERT, 14.5)}{txt(66, 126, 'la plus basse', GRIS, 13.5)}{txt(226, 126, 'la plus haute', GRIS, 13.5)}
  </Carte>);

// ═════════════════════ SCHÉMAS DES EXERCICES ═════════════════════
// { type: 'sti2Spec', titre, lignes, vue: 'spectre' | 'signal' | 'accordeur' ; panneaux: [{ type: 'spectre', son ou raies, fMax, pasF, finF, aMax, pas, fin, lettres: [[l, f, a]] } | { type: 'signal', son, tmax, pasT, finT, yMin, yMax, pas, fin }] ; note, frequence, reference }
function Accordeur({ note, frequence, reference }) {
  const ecart = Math.max(-1, Math.min(1, (parseFloat(frequence) - parseFloat(reference)) / 12)), a = ecart * 0.95;
  return (
    <svg viewBox="0 0 360 214" role="img" aria-label={`Écran d’un accordeur : ${note} ; ${frequence} Hz ; référence ${reference} Hz.`} style={{ width: '100%', maxWidth: 380, display: 'block', margin: '0 auto' }}>
      <rect x="6" y="6" width="348" height="202" rx="22" fill="#1e293b" stroke="#020617" strokeWidth="2"/><rect x="24" y="22" width="312" height="150" rx="8" fill="#d9f0dd"/>
      <path d="M92,118 A104,104 0 0 1 268,118" fill="none" stroke={ENCRE} strokeWidth="2.5"/>
      {[-1, -0.5, 0, 0.5, 1].map(v => { const b = v * 0.95; return <line key={v} x1={180 + 107 * Math.sin(b)} y1={171 - 107 * Math.cos(b)} x2={180 + (v ? 97 : 90) * Math.sin(b)} y2={171 - (v ? 97 : 90) * Math.cos(b)} stroke={v ? ENCRE : VERT} strokeWidth={v ? 2.5 : 5}/>; })}
      <line x1={180 + 34 * Math.sin(a)} y1={171 - 34 * Math.cos(a)} x2={180 + 92 * Math.sin(a)} y2={171 - 92 * Math.cos(a)} stroke={ROUGE} strokeWidth="4" strokeLinecap="round"/>
      <text x="38" y="52" fontSize="25" fontWeight="800" fill={ENCRE}>{note}</text><text x="324" y="52" textAnchor="end" fontSize="22" fontWeight="800" fill={ENCRE}>{frequence}{NB}Hz</text>
      <text x="38" y="162" fontSize="15" fontWeight="700" fill={ENCRE}>réf. {reference}{NB}Hz</text><text x="324" y="162" textAnchor="end" fontSize="15" fontWeight="700" fill={ENCRE}>pile 80{NB}%</text>
      <circle cx="180" cy="190" r="9" fill="#475569" stroke="#94a3b8" strokeWidth="2"/>
    </svg>);
}
export function SchemaSti2Spec({ titre, lignes = [], vue, panneaux = [], note, frequence, reference }) {
  const ref = useRef(null), etroit = useEtroit(ref, 400);
  const p = panneaux.map(q => (q.type === 'signal' ? { h: 124, ...q, courbes: [{ f: x => M.u(q.son, x), couleur: '#facc15' }] }
    : { h: 134, ...q, raies: q.raies || [...(q.son.dc ? [{ f: 0, a: Math.abs(q.son.dc), couleur: '#facc15' }] : []), ...M.raies(q.son).map(r => ({ f: r.f, a: r.a, couleur: '#facc15' }))],
      calque: ({ X, Y }) => (q.lettres || []).map(([l, f, a]) => <g key={l}><circle cx={X(f)} cy={Y(a)} r="11.5" fill="#fff"/><text x={X(f)} y={Y(a) + 5.5} textAnchor="middle" fontSize="16" fontWeight="800" fill={ENCRE}>{l}</text></g>) }));
  return (
    <figure ref={ref} style={{ margin: 0 }}>
      {vue === 'accordeur' ? <Accordeur note={note} frequence={frequence} reference={reference}/> : <Analyseur panneaux={p} etroit plat={false} marge={etroit ? 60 : 0} maxWidth={430} label={`${titre}. ${lignes.join(' ; ')}`}/>}
      <figcaption style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt2, lineHeight: 1.45, marginTop: 4 }}><strong style={{ color: KIT.txt }}>{titre}</strong>{lignes.map(l => <span key={l}> · {l}</span>)}</figcaption>
    </figure>);
}
