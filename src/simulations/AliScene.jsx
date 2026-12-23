/* eslint-disable react-refresh/only-export-components */
// Scènes et cartes de la simulation 410 « Amplifier avec un ALI » (première STL). Valeurs : aliModele.js.
import { useRef } from "react";
import { Formule } from "../commun";
import { useEtroit } from "./exploAnim";
import { Oscillo as Appareil } from "./Sti2dAppareils";
import * as M from "./aliModele";

const K = { txt: '#0f172a', gris: '#475569', fil: '#334155', ve: '#ea580c', vs: '#2563eb', grille: '#cbd5e1', sat: '#dc2626', ok: '#15803d' };
const Txt = ({ x, y, children, s = 15, c = K.txt, a = 'middle', w = 700 }) => <text x={x} y={y} textAnchor={a} fontSize={s} fontWeight={w} fill={c} stroke="white" strokeWidth="3" paintOrder="stroke">{children}</text>;
const Resistance = ({ x, y, vertical = false, l = 50 }) => vertical
  ? <rect x={x - 9} y={y} width="18" height={l} rx="2" fill="white" stroke={K.fil} strokeWidth="2.5" />
  : <rect x={x} y={y - 9} width={l} height="18" rx="2" fill="white" stroke={K.fil} strokeWidth="2.5" />;

// ───────────── Schéma du montage amplificateur non inverseur ─────────────
// Entrée + en haut (Ve), entrée − en bas : nœud vers R1 (à la masse) et R2 (retour de la sortie, sous l'ALI) ; aucun fil ne se croise.
export function Montage({ R1 = 1, R2 = 10, cacheA = false, satur = false, titre }) {
  const ref = useRef(null), kf = useEtroit(ref, 420) ? 1.5 : 1.15;
  const A = M.gain(R1, R2);
  return (
    <svg ref={ref} viewBox="0 0 560 320" style={{ width: '100%', maxWidth: 520, display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 }} role="img"
      aria-label={titre || `Montage amplificateur non inverseur : la tension Ve du capteur arrive sur l’entrée +, R1 = ${M.kohm(R1)} relie l’entrée − à la masse, R2 = ${M.kohm(R2)} relie la sortie à l’entrée −.`}>
      {/* ALI */}
      <path d="M220,60 L220,200 L340,130 Z" fill="#f1f5f9" stroke={K.fil} strokeWidth="3" strokeLinejoin="round" />
      <Txt x={233} y={102} s={20 * kf} c={K.fil}>+</Txt><Txt x={233} y={172} s={20 * kf} c={K.fil}>−</Txt>
      <Txt x={272} y={130} s={18 * kf} c={K.fil}>∞</Txt><Txt x={272} y={148} s={11 * kf} c={K.gris}>ALI</Txt>
      <line x1="280" y1="95" x2="280" y2="52" stroke={K.gris} strokeWidth="1.5" /><Txt x={288} y={50} s={12.5 * kf} c={K.gris} a="start">+12 V</Txt>
      <line x1="280" y1="165" x2="280" y2="200" stroke={K.gris} strokeWidth="1.5" /><Txt x={288} y={204} s={12.5 * kf} c={K.gris} a="start">−12 V</Txt>
      {/* entrée + : source Ve */}
      <path d="M44,192 L44,95 L220,95" stroke={K.ve} strokeWidth="3" fill="none" />
      <circle cx="44" cy="210" r="18" fill="white" stroke={K.ve} strokeWidth="3" /><path d="M33,210 Q38.5,200 44,210 Q49.5,220 55,210" fill="none" stroke={K.ve} strokeWidth="2.5" />
      <line x1="44" y1="228" x2="44" y2="290" stroke={K.fil} strokeWidth="2.5" />
      <Txt x={56} y={128} s={15 * kf} c={K.ve} a="start">Ve</Txt><Txt x={56} y={148} s={12 * kf} c={K.gris} a="start" w={600}>(capteur)</Txt>
      {/* entrée − : nœud, R1 vers la masse, R2 vers la sortie */}
      <path d="M220,165 L150,165 L150,180" stroke={K.fil} strokeWidth="2.5" fill="none" /><circle cx="190" cy="165" r="4" fill={K.fil} />
      <Resistance x={150} y={180} vertical l={60} /><line x1="150" y1="240" x2="150" y2="290" stroke={K.fil} strokeWidth="2.5" />
      <Txt x={134} y={204} s={14 * kf} c={K.fil} a="end">R1</Txt><Txt x={134} y={224} s={12.5 * kf} c={K.fil} a="end">{M.kohm(R1)}</Txt>
      <path d="M190,165 L190,240 L245,240" stroke={K.fil} strokeWidth="2.5" fill="none" />
      <Resistance x={245} y={240} l={70} /><Txt x={280} y={274} s={14 * kf} c={K.fil}>{`R2 = ${M.kohm(R2)}`}</Txt>
      <path d="M315,240 L410,240 L410,130" stroke={K.fil} strokeWidth="2.5" fill="none" />
      {/* sortie */}
      <path d="M340,130 L480,130" stroke={satur ? K.sat : K.vs} strokeWidth="3" /><circle cx="410" cy="130" r="4" fill={K.fil} />
      <circle cx="480" cy="130" r="5" fill="white" stroke={K.vs} strokeWidth="2.5" />
      <line x1="480" y1="282" x2="480" y2="137" stroke={K.vs} strokeWidth="2" strokeDasharray="5 4" markerEnd="url(#alifl)" />
      <Txt x={494} y={214} s={15 * kf} c={K.vs} a="start">Vs</Txt>
      {/* masse */}
      <line x1="24" y1="290" x2="500" y2="290" stroke={K.fil} strokeWidth="2.5" />
      <path d="M150,290 L150,298 M136,298 L164,298 M141,304 L159,304 M146,310 L154,310" stroke={K.fil} strokeWidth="2.5" />
      <defs><marker id="alifl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill={K.vs} /></marker></defs>
      {!cacheA && <Txt x={420} y={110} s={14 * kf} c={K.gris} a="start">{`A = ${M.nbf(A, A < 10 ? 1 : 0)}`}</Txt>}
    </svg>);
}

// ───────────── Oscilloscope : Ve (voie 1) et Vs (voie 2), l'appareil commun du site ─────────────
export const COUL_VE = '#fb923c', COUL_VS = '#38bdf8';
export const BASE_TEMPS = 0.0005;   // 500 µs par division : deux périodes et demie d'un signal de 500 Hz à l'écran
const periodique = f => tmax => Array.from({ length: 241 }, (_, k) => { const t = tmax * k / 240; return [t, f(t)]; });
// continu : la voie affiche une tension constante (capteur de force) ; sinon une sinusoïde d'amplitude ve (GBF, 500 Hz)
export function Oscillo({ ve = 0.3, A = 11, c1 = 0.1, c2 = 1, cacheVs = false, continu = false, spot = null }) {
  const ref = useRef(null), etroit = useEtroit(ref, 420);
  const e = t => (continu ? ve : ve * Math.sin(2 * Math.PI * 500 * t));
  const voies = [{ trace: periodique(e), cal: c1, nom: 'Ve', couleur: COUL_VE }];
  if (!cacheVs) voies.push({ trace: periodique(t => M.vs(e(t), A)), cal: c2, nom: 'Vs', couleur: COUL_VS });
  const s = M.sature(ve, A) && !cacheVs;
  return (
    <div ref={ref}>
      <Appareil voies={voies} base={BASE_TEMPS} etroit={etroit} spot={spot} maxWidth={560} marge={0}
        label={`Oscilloscope : voie 1 (Ve) à ${M.nbf(c1, 2)} V par division, voie 2 (Vs) à ${M.nbf(c2, 2)} V par division${s ? ' ; la sortie est écrêtée (saturation)' : ''}.`}
        reperes={s ? [{ v: M.VSAT, nom: 'saturation', couleur: '#fca5a5', voie: 1 }, { v: -M.VSAT, nom: '', couleur: '#fca5a5', voie: 1 }] : []} />
    </div>);
}
// Boutons de calibre d'une voie (V/div), comme le bouton « tension » de l'appareil
export function Calibre({ nom, valeur, onChange, couleur }) {
  const i = M.CALIBRES.indexOf(valeur), pas = d => onChange(M.CALIBRES[Math.max(0, Math.min(M.CALIBRES.length - 1, i + d))]);
  const b = { minWidth: 44, minHeight: 40, borderRadius: 10, border: `1.5px solid ${K.grille}`, background: '#fff', fontSize: 18, fontWeight: 800, color: K.txt, cursor: 'pointer' };
  return (
    <div role="group" aria-label={`Calibre de la ${nom}`} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 700, color: K.txt }}>
      <span style={{ width: 10, height: 10, borderRadius: 5, background: couleur }} />{nom}
      <button type="button" style={b} onClick={() => pas(-1)} disabled={i <= 0} aria-label={`${nom} : calibre plus petit (courbe plus haute)`}>−</button>
      <span style={{ minWidth: 72, textAlign: 'center' }}>{cal(valeur)} V/div</span>
      <button type="button" style={b} onClick={() => pas(1)} disabled={i >= M.CALIBRES.length - 1} aria-label={`${nom} : calibre plus grand (courbe plus petite)`}>+</button>
    </div>);
}
const cal = c => M.nbf(c, c < 0.1 ? 2 : c < 1 ? 1 : 0);

// ───────────── Banc de mesure : capteur de force, conditionneur (ALI), carte avec son CAN ─────────────
// n : nombre de masses de 100 g accrochées (0 à 4) ; chaque masse ajoute 0,10 V à la sortie du capteur. A = 1 : pas d'amplification.
export const VE_MASSE = 0.1;
export function Banc({ n = 0, A = 1, t = 0, regler, cacheN = false }) {
  const ref = useRef(null), etroit = useEtroit(ref, 480);
  const ve = n * VE_MASSE, v = M.vs(ve, A), N = Math.min(1023, Math.max(0, M.nQuanta(v))), amp = A > 1;
  const W = etroit ? 410 : 720, H = etroit ? 310 : 290;
  const cap = etroit ? { x: 0, y: 30 } : { x: 6, y: 6 }, ali = etroit ? { x: 262, y: 44 } : { x: 290, y: 40 }, carte = etroit ? { x: 202, y: 180, k: 0.86 } : { x: 476, y: 22, k: 1 };
  const fleche = 2.2 * n;                       // flèche de la lame (dessin)
  const fil1 = etroit ? 'M176,86 C225,86 220,110 262,110' : 'M196,62 C240,62 250,106 290,106';
  const fil2 = etroit ? 'M322,170 C322,180 304,178 304,190' : 'M410,106 C440,106 446,86 476,86';
  const points = (d, k, couleur) => <path d={d} fill="none" stroke={couleur} strokeWidth="7" strokeLinecap="round" strokeDasharray={`0.1 ${k > 0 ? 24 : 2000}`} strokeDashoffset={-t * 40} opacity={k > 0 ? 1 : 0} />;
  return (
    <div ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" style={{ width: '100%', maxWidth: 760, display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 }}
        aria-label={`Banc de mesure : ${n} masse${n > 1 ? 's' : ''} de 100 g sur le capteur de force, tension du capteur ${M.nbf(ve, 2)} V, ${amp ? `amplifiée en ${M.nbf(v, 2)} V` : 'sans amplification'}${cacheN ? '' : `, le CAN affiche ${N} sur 1023`}.`}>
        {/* potence et lame du capteur de force */}
        <g transform={`translate(${cap.x} ${cap.y})`}>
          <rect x="4" y="262" width="86" height="12" rx="4" fill="#64748b" /><rect x="14" y="30" width="12" height="234" rx="4" fill="#94a3b8" />
          <rect x="6" y="40" width="34" height="34" rx="5" fill="#475569" />
          <path d={`M40,50 C90,50 130,${50 + fleche * 0.3} 176,${50 + fleche} L176,${64 + fleche} C130,${64 + fleche * 0.3} 90,64 40,64 Z`} fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <rect x="78" y={53 + fleche * 0.08} width="34" height="8" rx="2" fill="#f59e0b" stroke="#b45309" />
          <text x="95" y="36" textAnchor="middle" fontSize="15" fontWeight="800" fill={K.txt}>capteur de force</text>
          <line x1="156" x2="156" y1={62 + fleche} y2={96 + fleche} stroke="#334155" strokeWidth="2.5" />
          <path d={`M140,${96 + fleche} h32`} stroke="#334155" strokeWidth="4" />
          {Array.from({ length: n }, (_, i) => <g key={i}><rect x="130" y={98 + fleche + i * 27} width="52" height="24" rx="5" fill="#b8860b" stroke="#78350f" strokeWidth="1.5" /><text x="156" y={115 + fleche + i * 27} textAnchor="middle" fontSize="13" fontWeight="800" fill="white">100 g</text></g>)}
          <text x="52" y="120" fontSize="17" fontWeight="800" fill={COUL_VE}>{M.nbf(ve, 2)} V</text>
        </g>
        {/* fils : les points avancent quand il y a un signal */}
        <path d={fil1} fill="none" stroke={COUL_VE} strokeWidth="3.5" />{points(fil1, n, '#c2410c')}
        <path d={fil2} fill="none" stroke={amp ? '#0284c7' : COUL_VE} strokeWidth="3.5" />{points(fil2, n, amp ? '#075985' : '#c2410c')}
        {/* conditionneur */}
        <g transform={`translate(${ali.x} ${ali.y})`}>
          <rect x="0" y="6" width="120" height="120" rx="14" fill={amp ? '#eff6ff' : '#f8fafc'} stroke={amp ? '#0284c7' : '#94a3b8'} strokeWidth="2" strokeDasharray={amp ? undefined : '7 6'} />
          {amp ? <><path d="M34,36 L34,96 L90,66 Z" fill="white" stroke={K.fil} strokeWidth="2.5" strokeLinejoin="round" /><text x="52" y="71" textAnchor="middle" fontSize="16" fill={K.fil}>∞</text>
            <text x="60" y="118" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0369a1">{`A = ${M.nbf(A, A < 10 ? 1 : 0)}`}</text></>
            : <><text x="60" y="62" textAnchor="middle" fontSize="15" fontWeight="700" fill={K.gris}>pas</text><text x="60" y="82" textAnchor="middle" fontSize="15" fontWeight="700" fill={K.gris}>d’amplificateur</text></>}
          <text x="60" y="0" textAnchor="middle" fontSize="15" fontWeight="800" fill={K.txt}>conditionneur</text>
          {amp && <text x="60" y="27" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0369a1">{M.nbf(v, 2)} V</text>}
        </g>
        {/* carte et son CAN */}
        <g transform={`translate(${carte.x} ${carte.y}) scale(${carte.k})`}>
          <rect x="0" y="12" width="236" height="178" rx="14" fill="#0f766e" stroke="#115e59" strokeWidth="2" />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={14 + i * 18} y="174" width="9" height="11" rx="2" fill="#0f172a" />)}
          <circle cx="26" cy="64" r="8" fill="#facc15" stroke="#854d0e" strokeWidth="2" /><text x="26" y="88" textAnchor="middle" fontSize="12" fontWeight="800" fill="white">A0</text>
          <text x="118" y="38" textAnchor="middle" fontSize="15" fontWeight="800" fill="white">CAN 10 bits, 0 à 5 V</text>
          <rect x="52" y="50" width="170" height="70" rx="8" fill="#d9f99d" stroke="#3f6212" strokeWidth="2" />
          <text x="137" y="98" textAnchor="middle" fontSize="42" fontWeight="800" fontFamily="ui-monospace, Menlo, Consolas, monospace" fill="#1a2e05">{cacheN ? '?' : N}</text>
          <text x="137" y="136" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ccfbf1">nombre lu (maximum 1023)</text>
          <rect x="18" y="146" width="200" height="14" rx="7" fill="#134e4a" /><rect x="18" y="146" width={200 * Math.min(1, v / M.CAN_MAX)} height="14" rx="7" fill="#a3e635" />
        </g>
      </svg>
      {regler && <div role="group" aria-label="Masses accrochées au capteur" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', marginTop: 6 }}>
        <button type="button" onClick={() => regler(Math.max(0, n - 1))} disabled={n <= 0} style={bMasse}>− Retirer 100 g</button>
        <span style={{ fontSize: 14.5, fontWeight: 800, color: K.txt, minWidth: 92, textAnchor: 'middle', textAlign: 'center' }}>{n * 100} g</span>
        <button type="button" data-masse="plus" onClick={() => regler(Math.min(4, n + 1))} disabled={n >= 4} style={bMasse}>+ Ajouter 100 g</button>
      </div>}
    </div>);
}
const bMasse = { minHeight: 44, padding: '6px 14px', borderRadius: 10, border: `1.5px solid #b45309`, background: '#fef3c7', color: K.txt, fontSize: 14.5, fontWeight: 800, cursor: 'pointer' };

// ───────────── Montage à câbler : l'élève choisit la borne du capteur et les deux résistances ─────────────
export function Cablage({ cab, regler }) {
  const { borne, masse, retour } = cab;
  const zone = (cle, valeur, x, y, w, h, nom, l) => (
    <g role="button" tabIndex={0} data-cablage={cle} aria-label={nom} style={{ cursor: 'pointer' }} onClick={() => regler(cle, valeur)}
      onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); regler(cle, valeur); } }}>
      <rect x={x} y={y} width={w} height={h} rx="8" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" strokeDasharray={l ? undefined : '6 4'} />
      <text x={x + w / 2} y={y + h / 2 + 6} textAnchor="middle" fontSize="18" fontWeight="800" fill={K.txt}>{l || '?'}</text>
    </g>);
  const bouton = (y, signe, k) => (
    <g role="button" tabIndex={0} data-cablage={`borne-${k}`} aria-label={`Relier le capteur à l’entrée ${signe}`} style={{ cursor: 'pointer' }} onClick={() => regler('borne', k)}
      onKeyDown={ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); regler('borne', k); } }}>
      <circle cx="196" cy={y} r="24" fill="transparent" /><circle cx="196" cy={y} r="11" fill={borne === k ? COUL_VE : '#fef3c7'} stroke="#d97706" strokeWidth="2.5" />
    </g>);
  const R = { 1: 'R1 = 1,0 kΩ', 4.7: 'R2 = 4,7 kΩ' };
  return (
    <svg viewBox="0 0 560 340" role="group" aria-label="Montage à câbler" style={{ width: '100%', maxWidth: 600, display: 'block', margin: '0 auto', background: 'white', borderRadius: 10, touchAction: 'manipulation' }}>
      <path d="M220,60 L220,200 L340,130 Z" fill="#f1f5f9" stroke={K.fil} strokeWidth="3" strokeLinejoin="round" />
      <Txt x={238} y={103} s={24} c={K.fil}>+</Txt><Txt x={238} y={173} s={24} c={K.fil}>−</Txt><Txt x={276} y={137} s={22} c={K.fil}>∞</Txt>
      <circle cx="44" cy="262" r="24" fill="white" stroke={COUL_VE} strokeWidth="3" /><Txt x={44} y={268} s={17} c={COUL_VE}>Ve</Txt><Txt x={44} y={310} s={15} c={K.gris}>capteur</Txt>
      <path d="M44,286 L44,320" stroke={K.fil} strokeWidth="2.5" />
      {borne ? <path d={`M44,238 L44,${borne === '+' ? 95 : 165} L185,${borne === '+' ? 95 : 165}`} stroke={COUL_VE} strokeWidth="4" fill="none" /> : <path d="M44,238 L44,130 L100,130" stroke={COUL_VE} strokeWidth="4" fill="none" strokeDasharray="8 6" />}
      <path d="M207,95 L220,95 M207,165 L220,165" stroke={K.fil} strokeWidth="2.5" />
      {bouton(95, 'plus', '+')}{bouton(165, 'moins', '−')}
      {/* la seconde entrée (celle que le capteur n'occupe pas) est reliée aux deux résistances */}
      {borne && <>
        <path d={borne === '+' ? 'M196,176 L196,204 L150,204 L150,222' : 'M196,84 L196,40 L80,40 L80,204 L150,204 L150,222'} stroke={K.fil} strokeWidth="2.5" fill="none" />
        <path d="M150,290 L150,320" stroke={K.fil} strokeWidth="2.5" />
        <path d={`M150,204 L216,204 L216,241 L235,241 M345,241 L410,241 L410,130`} stroke={K.fil} strokeWidth="2.5" fill="none" />
      </>}
      {zone('masse', masse, 98, 222, 104, 68, 'Résistance entre l’entrée libre et la masse : toucher pour changer', masse ? R[masse].split(' = ')[0] : '')}
      {zone('retour', retour, 235, 218, 110, 46, 'Résistance entre la sortie et l’entrée libre : toucher pour changer', retour ? R[retour].split(' = ')[0] : '')}
      <path d="M340,130 L480,130" stroke={COUL_VS} strokeWidth="3.5" /><circle cx="480" cy="130" r="6" fill="white" stroke={COUL_VS} strokeWidth="3" /><Txt x={505} y={136} s={18} c="#0369a1">Vs</Txt>
      <line x1="24" y1="320" x2="500" y2="320" stroke={K.fil} strokeWidth="2.5" />
      <path d="M270,320 L270,326 M256,326 L284,326 M261,332 L279,332 M266,338 L274,338" stroke={K.fil} strokeWidth="2.5" />
    </svg>);
}

// ───────────── Caractéristique de transfert Vs = f(Ve) ─────────────
export function Carac({ A = 11, ve = null, vu = null }) {
  const ref = useRef(null), kf = useEtroit(ref, 380) ? 1.35 : 1;
  const W = 420, H = 280, cx = 210, cy = 140, sx = 90, sy = 11;           // 1 V d'entrée = 90 px ; 1 V de sortie = 11 px
  const X = v => cx + v * sx, Y = v => cy - v * sy;
  const vsat = M.veMaxSansSat(A);
  return (
    <svg ref={ref} viewBox={`0 -26 ${W} ${H + 56}`} style={{ width: '100%', maxWidth: 420, display: 'block', margin: '0 auto', background: 'white', borderRadius: 10 }} role="img"
      aria-label={`Caractéristique de transfert : Vs = A × Ve tant que |Vs| < 11 V, puis palier de saturation ; pente A = ${M.nbf(A, 1)}.`}>
      <line x1="10" y1={cy} x2={W - 10} y2={cy} stroke="#94a3b8" /><line x1={cx} y1="0" x2={cx} y2={H} stroke="#94a3b8" />
      {[-11, 11].map(v => <g key={v}><line x1="10" y1={Y(v)} x2={W - 10} y2={Y(v)} stroke={K.sat} strokeDasharray="5 4" strokeWidth="1.2" /><Txt x={14} y={Y(v) + (v > 0 ? -7 : 19)} s={12.5 * kf} c={K.sat} a="start">{`${v > 0 ? '+' : '−'}11 V`}</Txt></g>)}
      {/* vu : on ne trace que la partie déjà parcourue par l’élève (de − vu à + vu) */}
      <polyline points={[-(vu ?? 2), -vsat, vsat, vu ?? 2].map((x, i) => (i === 1 || i === 2 ? Math.max(-(vu ?? 2), Math.min(vu ?? 2, x)) : x)).map(x => `${X(x)},${Y(M.vs(x, A))}`).join(' ')} fill="none" stroke={K.vs} strokeWidth="3.5" />
      {[-2, -1, 1, 2].map(v => <g key={v}><line x1={X(v)} y1={cy - 4} x2={X(v)} y2={cy + 4} stroke="#94a3b8" /><Txt x={X(v)} y={cy + 20} s={12.5 * kf} c={K.gris} w={600}>{v < 0 ? `−${-v}` : v}</Txt></g>)}
      <Txt x={W - 12} y={cy - 8} s={13.5 * kf} c={K.ve} a="end">Ve (V)</Txt><Txt x={cx + 8} y={-10} s={13.5 * kf} c={K.vs} a="start">Vs (V)</Txt>
      {ve !== null && <circle cx={X(Math.max(-2, Math.min(2, ve)))} cy={Y(M.vs(ve, A))} r="6" fill={M.sature(ve, A) ? K.sat : K.ve} stroke="white" strokeWidth="2" />}
      <Txt x={W / 2} y={H + 22} s={12.5 * kf} c={K.gris} w={600}>palier = saturation</Txt>
    </svg>);
}

// ───────────── Jauge du CAN (0 à 5 V) ─────────────
export function JaugeCan({ v = 0, umax = 0.4, cachePas = false }) {
  const f = Math.min(1.15, v / M.CAN_MAX), trop = v > M.CAN_MAX;
  return (
    <div style={{ fontSize: 14, color: K.txt }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}><span>Plage du CAN (0 à 5 V) utilisée</span><span style={{ color: trop ? K.sat : K.ok }}>{trop ? 'dépassée' : `${M.nbf(100 * v / M.CAN_MAX, 0)} %`}</span></div>
      <div style={{ position: 'relative', height: 18, borderRadius: 9, background: '#e2e8f0', overflow: 'hidden', marginTop: 4 }}>
        <div style={{ width: `${Math.min(100, f * 100)}%`, height: '100%', background: trop ? K.sat : K.ok }} />
      </div>
      {!cachePas && <div style={{ fontSize: 12.5, color: K.gris, marginTop: 3 }}>sans amplification : {M.nQuanta(umax)} pas du CAN pour toute la mesure ; avec : {M.nQuanta(Math.min(v, M.CAN_MAX))} pas</div>}
    </div>);
}

// ───────────── Cartes « À retenir » ─────────────
const Carte = ({ children, label, h = 150 }) => <svg viewBox={`0 0 300 ${h}`} style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto', background: 'white', borderRadius: 8 }} role="img" aria-label={label}>{children}</svg>;
export function CarteAmpli() {
  return <Carte label="Amplificateur non inverseur : Ve sur l’entrée +, R1 entre l’entrée − et la masse, R2 entre la sortie et l’entrée − ; A égale Vs divisé par Ve, soit 1 plus R2 divisé par R1." h={150}>
    <path d="M110,25 L110,105 L175,65 Z" fill="#f1f5f9" stroke={K.fil} strokeWidth="2" />
    <text x="117" y="50" fontSize="14" fill={K.fil}>+</text><text x="118" y="92" fontSize="14" fill={K.fil}>−</text><text x="140" y="71" fontSize="15" fontWeight="700" textAnchor="middle" fill={K.fil}>∞</text>
    <path d="M30,45 L110,45" stroke={K.ve} strokeWidth="2.5" /><text x="30" y="37" fontSize="14" fontWeight="700" fill={K.ve}>Ve</text>
    <path d="M110,88 L70,88 L70,96" stroke={K.fil} strokeWidth="2" fill="none" /><circle cx="95" cy="88" r="3" fill={K.fil} />
    <rect x="63" y="96" width="14" height="26" fill="white" stroke={K.fil} strokeWidth="2" /><text x="56" y="114" fontSize="13" fontWeight="700" textAnchor="end" fill={K.fil}>R1</text>
    <line x1="70" y1="122" x2="70" y2="134" stroke={K.fil} strokeWidth="2" /><line x1="60" y1="134" x2="80" y2="134" stroke={K.fil} strokeWidth="2" />
    <path d="M95,88 L95,128 L130,128" stroke={K.fil} strokeWidth="2" fill="none" /><rect x="130" y="121" width="40" height="14" fill="white" stroke={K.fil} strokeWidth="2" />
    <text x="150" y="115" fontSize="13" fontWeight="700" textAnchor="middle" fill={K.fil}>R2</text>
    <path d="M170,128 L205,128 L205,65" stroke={K.fil} strokeWidth="2" fill="none" />
    <path d="M175,65 L240,65" stroke={K.vs} strokeWidth="2.5" /><text x="246" y="70" fontSize="14" fontWeight="700" fill={K.vs}>Vs</text>
  </Carte>;
}
export function CarteSat() {
  return <Carte label="Saturation : la sortie ne peut pas dépasser environ ± 11 V pour une alimentation ± 12 V ; au-delà, le signal est écrêté." h={140}>
    <line x1="10" y1="70" x2="290" y2="70" stroke="#94a3b8" />
    {[-1, 1].map(k => <line key={k} x1="10" y1={70 - k * 40} x2="290" y2={70 - k * 40} stroke={K.sat} strokeDasharray="5 4" />)}
    <polyline points={Array.from({ length: 121 }, (_, i) => { const x = 10 + i * (280 / 120), v = Math.max(-40, Math.min(40, 60 * Math.sin(i / 120 * 4 * Math.PI))); return `${x},${70 - v}`; }).join(' ')} fill="none" stroke={K.vs} strokeWidth="2.5" />
    <text x="286" y="24" fontSize="12.5" fontWeight="700" fill={K.sat} textAnchor="end">+ Vsat ≈ + 11 V</text>
    <text x="286" y="126" fontSize="12.5" fontWeight="700" fill={K.sat} textAnchor="end">− Vsat ≈ − 11 V</text>
  </Carte>;
}
export function CarteCan() {
  return <Carte label="Adapter le conditionneur : choisir A pour que la tension maximale amplifiée remplisse la plage du CAN sans la dépasser." h={130}>
    {[[0.4, 'sans amplification'], [4.4, 'avec A adapté']].map(([v, n], k) => <g key={k}>
      <text x="8" y={34 + k * 46} fontSize="13" fontWeight="700" fill={K.txt}>{n}</text>
      <rect x="140" y={22 + k * 46} width="150" height="16" rx="4" fill="#e2e8f0" />
      <rect x="140" y={22 + k * 46} width={150 * v / 5} height="16" rx="4" fill={K.ok} />
      <text x="290" y={56 + k * 46 - 6} fontSize="12" fill={K.gris} textAnchor="end">{k ? 'presque toute la plage' : 'une petite partie de la plage'}</text></g>)}
    <text x="150" y="124" fontSize="12.5" fill={K.gris} textAnchor="middle">plus de pas du CAN utilisés : mesure plus fine</text>
  </Carte>;
}
const mi = t => <mi mathvariant="normal">{t}</mi>;
export const F_A = <Formule><mi>A</mi><mo>=</mo><mfrac><msub><mi>V</mi>{mi('s')}</msub><msub><mi>V</mi>{mi('e')}</msub></mfrac><mo>=</mo><mn>1</mn><mo>+</mo><mfrac><msub><mi>R</mi><mn>2</mn></msub><msub><mi>R</mi><mn>1</mn></msub></mfrac></Formule>;
