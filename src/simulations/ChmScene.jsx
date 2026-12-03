// Scènes de la simulation 374 « La chaîne de mesure : conditionner et numériser » : jauge de réservoir et chaîne, caractéristique de l'ensemble,
// loupe sur le CAN (escalier des nombres N) et réponse à un échelon. SVG sobres, textes d'au moins 12 dans un viewBox de 420 de large.
import * as M from "./chmModele";
import { K, svgStyle } from "./schemaOutils";

const NB = M.NB, nb = M.nbf;
const BLEU = '#0369a1', ORANGE = '#ea580c', VERT = '#15803d', ROUGE = '#dc2626', VIOLET = '#7c3aed', GRIS = '#64748b';
const halo = { stroke: '#fff', strokeWidth: 3.5, paintOrder: 'stroke' };
const tx = (x, y, s, o = {}) => <text x={x} y={y} fontSize={o.size ?? 12.5} fontWeight={o.gras ? 800 : 500} fill={o.fill ?? K.txt} textAnchor={o.anchor ?? 'middle'} {...(o.halo ? halo : {})}>{s}</text>;
const pointe = (x, y, a, c, l = 7) => <polygon points={`${x},${y} ${x - l * Math.cos(a - 0.45)},${y - l * Math.sin(a - 0.45)} ${x - l * Math.cos(a + 0.45)},${y - l * Math.sin(a + 0.45)}`} fill={c}/>;
const fl = (x1, y1, x2, y2, c = GRIS, w = 2.2) => { const a = Math.atan2(y2 - y1, x2 - x1); return <g><line x1={x1} y1={y1} x2={x2 - 4 * Math.cos(a)} y2={y2 - 4 * Math.sin(a)} stroke={c} strokeWidth={w}/>{pointe(x2, y2, a, c)}</g>; };

// ---------- jauge de réservoir + chaîne (progressive) ----------
// niveau : 1 capteur seul, 2 + pont diviseur, 3 + amplificateur, 4 + CAN, 5 + calculateur et afficheur
export function JaugeScene({ h, Rf, A, n, pe, niveau = 5, cacheU = false, aria }) {
  const R = M.rDeH(h), U = M.uPont(R, Rf), Us = M.uAmpli(U, A), N = M.nDeU(Us, pe, n), hAff = M.hDeN(N, pe, n, Rf, A);
  const sat = A * U > M.VSAT + 1e-9;
  const yFond = 252, yHaut = 40, hauteur = yFond - yHaut, yN = yFond - hauteur * h / M.HMAX;
  const blocs = [
    niveau >= 2 && { t: 'Conditionneur', s: niveau >= 3 ? `pont + amplificateur A = ${nb(A, A % 1 ? 1 : 0)}` : 'pont diviseur de tension', c: BLEU },
    niveau >= 4 && { t: `CAN ${n} bits`, s: `0 à ${nb(pe, pe % 1 ? 1 : 0)}${NB}V · N = ${N}`, c: VIOLET },
    niveau >= 5 && { t: 'Calculateur', s: 'N → niveau', c: '#0f766e' },
    niveau >= 5 && { t: 'Afficheur', s: `${nb(hAff, 1)}${NB}cm`, c: VERT, gras: true },
  ].filter(Boolean);
  const valeurs = [`R = ${nb(R, 0)}${NB}Ω`, cacheU ? 'U = ?' : niveau >= 3 ? `Us = ${nb(Us, 2)}${NB}V${sat ? ' (sature)' : ''}` : `U = ${nb(U, 3)}${NB}V`, ''];
  return (
    <svg role="img" aria-label={aria ?? `Réservoir de carburant de ${nb(h, 0)} centimètres de hauteur de liquide, flotteur relié à un capteur résistif de ${nb(R, 0)} ohms.`} viewBox="0 0 420 300" width="100%" style={{ ...svgStyle, maxWidth: 440 }}>
      <rect x="2" y="2" width="416" height="296" rx="14" fill="#f8fafc" stroke={K.clair}/>
      {/* réservoir */}
      <rect x="22" y={yHaut} width="108" height={hauteur} rx="6" fill="#fff" stroke="#475569" strokeWidth="2.4"/>
      <rect x="24" y={yN} width="104" height={Math.max(0, yFond - yN - 2)} rx="3" fill="#fde68a" opacity="0.85"/>
      <line x1="24" x2="128" y1={yN} y2={yN} stroke="#d97706" strokeWidth="2"/>
      <rect x="60" y={yN - 9} width="34" height="12" rx="6" fill="#fff" stroke="#b45309" strokeWidth="2.2"/>
      {tx(77, 28, 'réservoir', { size: 12.5, gras: true })}
      {/* piste résistive et curseur */}
      <rect x="146" y={yHaut} width="12" height={hauteur} rx="5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.6"/>
      <line x1="94" y1={yN - 3} x2="148" y2={yN - 3} stroke="#b45309" strokeWidth="2.2"/>
      <circle cx="152" cy={yN - 3} r="5.5" fill={ORANGE} stroke="#fff" strokeWidth="1.5"/>
      {tx(152, yFond + 22, 'capteur résistif', { size: 12.5, gras: true, anchor: 'middle' })}
      <text x="26" y={yFond + 40} fontSize="12.5" fontWeight="800" fill={ORANGE}>h = {nb(h, 1)}{NB}cm</text>
      <text x="152" y={yFond + 40} fontSize="12.5" fontWeight="800" fill={BLEU}>R = {nb(R, 0)}{NB}Ω</text>
      {/* chaîne */}
      {blocs.length === 0 && <g>{tx(300, 120, 'Le capteur est une résistance :', { size: 13, gras: true })}{tx(300, 140, 'elle varie avec le niveau.', { size: 13 })}</g>}
      {blocs.map((b, i) => {
        const y = 14 + i * 70;
        return (<g key={b.t}>
          <rect x="236" y={y} width="170" height="46" rx="10" fill="#fff" stroke={b.c} strokeWidth="2.4"/>
          {tx(321, y + 20, b.t, { gras: true, fill: b.c, size: 13 })}{tx(321, y + 37, b.s, { size: 12, fill: b.gras ? VERT : K.txt, gras: b.gras })}
          {i < blocs.length - 1 && fl(321, y + 46, 321, y + 70, GRIS)}
          {i < blocs.length - 1 && valeurs[i + 1] && <text x="331" y={y + 62} fontSize="12" fontWeight="700" fill={K.txt}>{valeurs[i + 1]}</text>}
        </g>);
      })}
      {blocs.length > 0 && <g>{fl(160, 160, 234, 36, GRIS)}<text x="190" y="142" fontSize="12" fontWeight="700" fill={K.txt} {...halo}>R = {nb(R, 0)}{NB}Ω</text></g>}
    </svg>);
}

// ---------- caractéristique de l'ensemble : tension de sortie du conditionneur en fonction du niveau ----------
export function GrapheCarac({ Rf, A, pe, h, montrePE = true, etiquette = true, aria }) {
  const W = 420, Ht = 250, x0 = 48, x1 = 404, y0 = 206, y1 = 30, ymax = Math.max(5, pe) * 1.04;
  const X = v => x0 + (x1 - x0) * v / M.HMAX, Y = v => y0 - (y0 - y1) * v / ymax;
  const pts = []; for (let k = 0; k <= 80; k++) { const hh = k * 0.5; pts.push(`${X(hh).toFixed(1)},${Y(M.uDeH(hh, Rf, A)).toFixed(1)}`); }
  const hs = M.saturePourH(Rf, A), us = M.uDeH(h, Rf, A);
  const ticksY = pe > 5 ? [0, 2, 4, 6, 8, 10] : [0, 1, 2, 3, 4, 5];
  return (
    <svg role="img" aria-label={aria ?? `Tension de sortie du conditionneur en fonction du niveau h, de 0 à 40 centimètres.${etiquette ? ` À ${nb(h, 0)} centimètres : ${nb(us, 2)} volts.` : ''}`} viewBox={`0 0 ${W} ${Ht}`} width="100%" style={{ ...svgStyle, maxWidth: 440 }}>
      <rect x="2" y="2" width={W - 4} height={Ht - 4} rx="14" fill="#f8fafc" stroke={K.clair}/>
      {montrePE && <rect x={x0} y={Y(pe)} width={x1 - x0} height={y0 - Y(pe)} fill="#ede9fe" opacity="0.55"/>}
      {ticksY.filter(v => v <= ymax).map(v => <g key={v}><line x1={x0 - 4} x2={x0} y1={Y(v)} y2={Y(v)} stroke={K.txt}/>{tx(x0 - 8, Y(v) + 4, nb(v, 0), { anchor: 'end', size: 12 })}</g>)}
      {[0, 10, 20, 30, 40].map(v => <g key={v}><line x1={X(v)} x2={X(v)} y1={y0} y2={y0 + 4} stroke={K.txt}/>{tx(X(v), y0 + 19, nb(v, 0), { size: 12 })}</g>)}
      <line x1={x0} x2={x1 + 4} y1={y0} y2={y0} stroke={K.txt} strokeWidth="1.8"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 4} stroke={K.txt} strokeWidth="1.8"/>
      {tx((x0 + x1) / 2, y0 + 38, 'niveau h (cm)', { gras: true })}
      <text x="10" y="16" fontSize="12.5" fontWeight="800" fill={K.txt}>Us (V)</text>
      {montrePE && <g><line x1={x0} x2={x1} y1={Y(pe)} y2={Y(pe)} stroke={VIOLET} strokeWidth="1.8" strokeDasharray="6 4"/>{tx(x1 - 4, Y(pe) - 5, `pleine échelle du CAN : ${nb(pe, pe % 1 ? 1 : 0)}${NB}V`, { anchor: 'end', size: 12, fill: VIOLET, gras: true })}</g>}
      <polyline points={pts.join(' ')} fill="none" stroke={BLEU} strokeWidth="3.2" strokeLinejoin="round"/>
      {hs !== null && <g>{tx(x0 + 8, Y(M.VSAT) - 6, 'saturation de l’amplificateur : 5 V', { anchor: 'start', size: 12, fill: ROUGE, gras: true })}<circle cx={X(hs)} cy={Y(M.VSAT)} r="4.5" fill={ROUGE}/></g>}
      <line x1={X(h)} x2={X(h)} y1={Y(us)} y2={y0} stroke={ORANGE} strokeWidth="1.6" strokeDasharray="4 3"/>
      <circle cx={X(h)} cy={Y(us)} r="6" fill={ORANGE} stroke="#fff" strokeWidth="2"/>
      {etiquette && <text x={Math.min(X(h) + 9, x1 - 70)} y={Math.min(Y(us) + 18, y0 - 8)} fontSize="12.5" fontWeight="800" fill={ORANGE} {...halo}>{nb(us, 2)}{NB}V</text>}
    </svg>);
}

// ---------- loupe sur le CAN : l'escalier des nombres N autour de la tension d'entrée ----------
export function LoupeCAN({ u, pe, n, aria }) {
  const q = M.quantum(pe, n), Nc = M.nDeU(u, pe, n), W = 420, Ht = 240, x0 = 52, x1 = 404, y0 = 202, y1 = 26;
  const kmin = Nc - 4, kmax = Nc + 4, umin = (kmin - 0.5) * q, umax = (kmax + 0.5) * q;
  const X = v => x0 + (x1 - x0) * (v - umin) / (umax - umin), Y = k => y0 - (y0 - y1) * (k - (kmin - 0.5)) / (kmax - kmin + 1);
  const marches = []; for (let k = kmin; k <= kmax; k++) marches.push(<line key={k} x1={X((k - 0.5) * q)} x2={X((k + 0.5) * q)} y1={Y(k)} y2={Y(k)} stroke={k === Nc ? ORANGE : BLEU} strokeWidth={k === Nc ? 4.2 : 3}/>);
  const ref = (k) => <g key={`r${k}`}><line x1={x0} x2={x0 - 4} y1={Y(k)} y2={Y(k)} stroke={K.txt}/>{tx(x0 - 8, Y(k) + 4, String(k), { anchor: 'end', size: 12 })}</g>;
  const kq = Nc - 2, xq1 = X((kq - 0.5) * q), xq2 = X((kq + 0.5) * q);
  return (
    <svg role="img" aria-label={aria ?? `Loupe sur le convertisseur : à ${nb(u * 1000, 1)} millivolts, le CAN donne N égal à ${Nc}. Un pas de N correspond à un quantum de ${nb(q * 1000, 2)} millivolts.`} viewBox={`0 0 ${W} ${Ht}`} width="100%" style={{ ...svgStyle, maxWidth: 440 }}>
      <rect x="2" y="2" width={W - 4} height={Ht - 4} rx="14" fill="#f8fafc" stroke={K.clair}/>
      <line x1={x0} x2={x1 + 4} y1={y0 + 6} y2={y0 + 6} stroke={K.txt} strokeWidth="1.8"/><line x1={x0} x2={x0} y1={y0 + 6} y2={y1 - 6} stroke={K.txt} strokeWidth="1.8"/>
      {[kmin, kmin + 2, Nc, kmax - 2, kmax].filter((v, i, t) => t.indexOf(v) === i).map(ref)}
      {tx(14, 18, 'N', { anchor: 'start', gras: true })}
      {tx((x0 + x1) / 2, y0 + 34, 'tension d’entrée U du CAN (mV)', { gras: true })}
      {[kmin, Nc, kmax].map(k => <g key={`u${k}`}><line x1={X(k * q)} x2={X(k * q)} y1={y0 + 6} y2={y0 + 11} stroke={K.txt}/>{tx(X(k * q), y0 + 23, nb(k * q * 1000, 1), { size: 12 })}</g>)}
      {marches}
      <line x1={X(u)} x2={X(u)} y1={Y(Nc)} y2={y0 + 6} stroke={ORANGE} strokeWidth="1.6" strokeDasharray="4 3"/>
      <circle cx={X(u)} cy={Y(Nc)} r="6" fill={ORANGE} stroke="#fff" strokeWidth="2"/>
      <text x={Math.min(X(u) + 10, x1 - 60)} y={Y(Nc) + 26} fontSize="13" fontWeight="800" fill={ORANGE} {...halo}>N = {Nc}</text>
      <g><line x1={xq1} x2={xq2} y1={Y(kq) - 12} y2={Y(kq) - 12} stroke={VERT} strokeWidth="2"/><line x1={xq1} x2={xq1} y1={Y(kq) - 17} y2={Y(kq) - 7} stroke={VERT} strokeWidth="2"/><line x1={xq2} x2={xq2} y1={Y(kq) - 17} y2={Y(kq) - 7} stroke={VERT} strokeWidth="2"/>
        <text x={(xq1 + xq2) / 2} y={Y(kq) - 22} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={VERT} {...halo}>un pas : q = {nb(q * 1000, 2)}{NB}mV</text></g>
    </svg>);
}

// ---------- réponse à un échelon : niveau affiché en fonction du temps ----------
export function GrapheReponse({ tau, t, h0 = 10, h1 = 30, tmax = 10, montre90 = true, aria }) {
  const W = 420, Ht = 240, x0 = 52, x1 = 404, y0 = 198, y1 = 24, hmin = 5, hmaxi = 35;
  const X = v => x0 + (x1 - x0) * v / tmax, Y = v => y0 - (y0 - y1) * (v - hmin) / (hmaxi - hmin);
  const pts = []; for (let k = 0; k <= 100; k++) { const tt = k * tmax / 100; pts.push(`${X(tt).toFixed(1)},${Y(M.reponse(tt, h0, h1, tau)).toFixed(1)}`); }
  const v = M.reponse(t, h0, h1, tau), h90 = h0 + 0.9 * (h1 - h0), frac = (v - h0) / (h1 - h0);
  return (
    <svg role="img" aria-label={aria ?? `Niveau affiché après un remplissage brusque de ${nb(h0, 0)} à ${nb(h1, 0)} centimètres : à ${nb(t, 1)} secondes, l’affichage est à ${nb(frac * 100, 0)} pour cent de l’écart.`} viewBox={`0 0 ${W} ${Ht}`} width="100%" style={{ ...svgStyle, maxWidth: 440 }}>
      <rect x="2" y="2" width={W - 4} height={Ht - 4} rx="14" fill="#f8fafc" stroke={K.clair}/>
      <line x1={x0} x2={x1 + 4} y1={y0} y2={y0} stroke={K.txt} strokeWidth="1.8"/><line x1={x0} x2={x0} y1={y0} y2={y1 - 6} stroke={K.txt} strokeWidth="1.8"/>
      {[0, 2, 4, 6, 8, 10].filter(s => s <= tmax).map(s => <g key={s}><line x1={X(s)} x2={X(s)} y1={y0} y2={y0 + 4} stroke={K.txt}/>{tx(X(s), y0 + 19, nb(s, 0), { size: 12 })}</g>)}
      {[10, 20, 30].map(s => <g key={s}><line x1={x0 - 4} x2={x0} y1={Y(s)} y2={Y(s)} stroke={K.txt}/>{tx(x0 - 8, Y(s) + 4, nb(s, 0), { anchor: 'end', size: 12 })}</g>)}
      {tx((x0 + x1) / 2, y0 + 36, 'temps après le remplissage (s)', { gras: true })}
      <text x="10" y="18" fontSize="12.5" fontWeight="800" fill={K.txt}>niveau (cm)</text>
      <polyline points={`${X(0)},${Y(h0)} ${X(0)},${Y(h1)} ${x1},${Y(h1)}`} fill="none" stroke={GRIS} strokeWidth="2" strokeDasharray="6 4"/>
      {tx(x1 - 4, Y(h1) - 6, 'niveau réel (échelon)', { anchor: 'end', size: 12, fill: GRIS, gras: true })}
      {montre90 && <g><line x1={x0} x2={x1} y1={Y(h90)} y2={Y(h90)} stroke={VERT} strokeWidth="1.6" strokeDasharray="3 3"/>{tx(x1 - 4, Y(h90) + 15, `90 % de l’écart : ${nb(h90, 0)}${NB}cm`, { anchor: 'end', size: 12, fill: VERT, gras: true })}</g>}
      <polyline points={pts.join(' ')} fill="none" stroke={BLEU} strokeWidth="3.2"/>
      <line x1={X(t)} x2={X(t)} y1={Y(v)} y2={y0} stroke={ORANGE} strokeWidth="1.6" strokeDasharray="4 3"/>
      <circle cx={X(t)} cy={Y(v)} r="6" fill={ORANGE} stroke="#fff" strokeWidth="2"/>
      <text x={Math.min(X(t) + 10, x1 - 130)} y={Math.max(Y(v) + 22, y1 + 14)} fontSize="12.5" fontWeight="800" fill={ORANGE} {...halo}>{nb(v, 1)}{NB}cm ({nb(frac * 100, 0)}{NB}%)</text>
    </svg>);
}

// ---------- bloc CAN seul : U en entrée, N en sortie (N masqué tant que montreN est faux) ----------
export function BlocCAN({ u, n, pe, montreN = true, aria }) {
  const N = M.nDeU(u, pe, n);
  return (
    <svg role="img" aria-label={aria ?? `Convertisseur analogique-numérique de ${n} bits et de pleine échelle ${nb(pe, pe % 1 ? 1 : 0)} volts : la tension d’entrée est de ${nb(u, 2)} volts.`} viewBox="0 0 420 150" width="100%" style={{ ...svgStyle, maxWidth: 440 }}>
      <rect x="2" y="2" width="416" height="146" rx="14" fill="#f8fafc" stroke={K.clair}/>
      {fl(24, 78, 140, 78, GRIS, 2.6)}{tx(80, 62, `U = ${nb(u, 2)}${NB}V`, { gras: true, fill: BLEU, size: 14 })}
      <rect x="142" y="38" width="136" height="80" rx="12" fill="#fff" stroke={VIOLET} strokeWidth="2.6"/>
      {tx(210, 66, 'CAN', { gras: true, fill: VIOLET, size: 16 })}{tx(210, 86, `${n} bits`, { size: 13 })}{tx(210, 104, `pleine échelle ${nb(pe, pe % 1 ? 1 : 0)}${NB}V`, { size: 12.5 })}
      {fl(280, 78, 396, 78, GRIS, 2.6)}{tx(340, 62, montreN ? `N = ${N}` : 'N = ?', { gras: true, fill: ORANGE, size: 14 })}
    </svg>);
}
