import { useRef } from "react";
import * as M from "./numModele";
import { coordSvg } from "./exploAnim";

// Scènes de la simulation 338 : transfert d’un fichier (débit), suite de bits bruitée (analogique ou numérique régénéré) et retard d’une impulsion dans un câble.
const BLEU = '#0369a1', ROUGE = '#be123c', VERT = '#15803d', GRIS = '#475569', ORANGE = '#c2410c', NOIR = '#0f172a';
const geom = etroit => etroit ? { W: 420, fs: 12, fl: 13.5 } : { W: 800, fs: 13.5, fl: 15 };

// ---- transfert d’un fichier : blocs de bits dans un tuyau et barre de progression
export function SceneDebit({ D, Mo, t = 0, etroit = false, montreD = true, montreT = true, aria }) {
  const { W, fs, fl } = geom(etroit), H = etroit ? 210 : 230, x0 = etroit ? 70 : 100, x1 = etroit ? 350 : 700, cy = etroit ? 78 : 86, h = etroit ? 38 : 46;
  const N = M.bitsDepuisOctets(Mo * 1e6), T = M.duree(N, D), cycle = 6.5, ph = (t / cycle) % 1.18, prog = Math.min(1, ph / 1), tsim = prog * T;
  // vitesse apparente des blocs : proportionnelle au logarithme du débit (pour rester lisible de 1 à 100 Mbit/s)
  const vit = 30 + 38 * Math.log10(Math.max(1, D / 1e6)), esp = 34, dec = ((t * vit) % esp), blocs = [];
  const deca = Math.floor((t * vit) / esp); let ib = 0;
  for (let x = x0 - esp + dec; x < x1 - 6; x += esp, ib++) if (x > x0 + 6) blocs.push(<g key={ib}><rect x={x} y={cy - 12} width="22" height="24" rx="4" fill="#bae6fd" stroke={BLEU} strokeWidth="1.6"/><text x={x + 11} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill={BLEU}>{['10', '01', '11', '00', '01', '10'][(((ib - deca) * 5) % 6 + 6) % 6]}</text></g>);
  const bx0 = x0, bx1 = x1, by = H - 52;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', maxWidth: etroit ? 460 : 860 }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={BLEU}>Transfert d’un fichier</text>
      <rect x={x0 - 8} y={cy - h / 2 - 6} width={x1 - x0 + 16} height={h + 12} rx="14" fill="#e0f2fe" opacity="0.55" stroke={BLEU} strokeWidth="1.4"/>
      {blocs}
      <rect x={8} y={cy - 22} width="48" height="44" rx="6" fill="#fff" stroke={NOIR} strokeWidth="2"/><text x={32} y={cy + 4} textAnchor="middle" fontSize="11.5" fontWeight="800" fill={NOIR}>{Mo}{' '}Mo</text>
      <rect x={W - 50} y={cy - 22} width="36" height="44" rx="6" fill="#f0fdf4" stroke={VERT} strokeWidth="2"/><text x={W - 32} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill={VERT}>reçu</text>
      <text x={14} y={cy + 44} fontSize={fs} fill={GRIS}>émetteur</text><text x={W - 14} y={cy + 44} textAnchor="end" fontSize={fs} fill={GRIS}>récepteur</text>
      {montreD && <text x={W / 2} y={cy - h / 2 - 16} textAnchor="middle" fontSize={fl} fontWeight="800" fill="#0c4a6e">débit {M.fr(D / 1e6, D >= 1e7 ? 0 : 1)}{' '}Mbit/s</text>}
      <rect x={bx0} y={by} width={bx1 - bx0} height="16" rx="8" fill="#e2e8f0" stroke="#94a3b8"/><rect x={bx0} y={by} width={Math.max(2, (bx1 - bx0) * prog)} height="16" rx="8" fill={VERT}/>
      <text x={bx0 - 10} y={by + 13} textAnchor="end" fontSize={fs} fill={GRIS}>fichier</text>
      <text x={(bx0 + bx1) / 2} y={by + 38} textAnchor="middle" fontSize={fl} fontWeight="800" fill="#334155">{montreT ? `temps écoulé : ${M.fr(tsim, T < 20 ? 1 : 0)} s sur ${M.fr(T, T < 20 ? 1 : 0)} s` : `${Math.round(prog * 100)} % du fichier reçu`}</text>
    </svg>);
}

// ---- suite de bits bruitée : émis, reçu analogique (amplifié, bruit cumulé), reçu numérique (régénéré)
export function SceneBits({ bits, n = 1, rsb = 6, graine = 1, t = 0, etroit = false, lignes = ['emis', 'ana', 'num'], aria }) {
  const { W, fs, fl } = geom(etroit), rg = M.transmettre(bits, n, rsb, graine), nb = bits.length, xa = etroit ? 20 : 130, xb = W - (etroit ? 14 : 20), pas = (xb - xa) / nb, hl = etroit ? 96 : 108, H = lignes.length * hl + 14, ph = hl - 46;
  const top = row => row * hl + 28, y = (row, v) => top(row) + ph - 6 - (v / (M.A_NIV * 1.35)) * (ph - 14), seuilY = row => y(row, M.seuil(M.A_NIV));
  const sweep = Math.min(nb, Math.floor(((t * 0.9) % 1.25) * nb));
  const niveau = (row, vals, couleurFn) => {
    let d = ''; vals.forEach((v, k) => { const x1 = xa + k * pas, x2 = x1 + pas; d += `${k ? 'L' : 'M'}${x1.toFixed(1)},${y(row, v).toFixed(1)} L${x2.toFixed(1)},${y(row, v).toFixed(1)} `; });
    return <path d={d} fill="none" stroke={couleurFn} strokeWidth="2.6" strokeLinejoin="round"/>;
  };
  const bitsLus = (row, lus) => lus.map((b, k) => <text key={k} x={xa + (k + 0.5) * pas} y={top(row) + ph + 16} textAnchor="middle" fontSize={etroit ? 11 : 13} fontWeight="800" fill={k >= sweep ? '#cbd5e1' : b === bits[k] ? VERT : ROUGE}>{b}</text>);
  const titres = { emis: ['Signal émis', NOIR], ana: [`Reçu — analogique, après ${n} tronçon${n > 1 ? 's' : ''} amplifiés`, ORANGE], num: [`Reçu — numérique, régénéré à chaque tronçon (${n})`, BLEU] };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', maxWidth: etroit ? 460 : 860 }}>
      {lignes.map((id, row) => {
        const [tit, col] = titres[id];
        return (<g key={id}>
          <text x={14} y={top(row) - 8} fontSize={fl - 1} fontWeight="800" fill={col}>{tit}</text>
          <rect x={xa} y={top(row)} width={xb - xa} height={ph} fill="#fff" stroke="#e2e8f0"/>
          <line x1={xa} x2={xb} y1={seuilY(row)} y2={seuilY(row)} stroke="#94a3b8" strokeDasharray="5 4"/>
          {row === 0 && <text x={xb - 4} y={seuilY(row) - 3} textAnchor="end" fontSize={fs - 2} fill={GRIS}>seuil {M.fr(M.seuil(M.A_NIV), 1)}{' '}V</text>}
          {id === 'emis' && niveau(row, bits.map(b => b * M.A_NIV), col)}
          {id === 'ana' && niveau(row, rg.ana, col)}
          {id === 'num' && niveau(row, rg.num.map(b => b * M.A_NIV), col)}
          {bitsLus(row, id === 'emis' ? bits : id === 'ana' ? rg.anaBits : rg.num)}
        </g>);
      })}
      <line x1={xa + sweep * pas} x2={xa + sweep * pas} y1={8} y2={H - 6} stroke={ROUGE} strokeWidth="1.6" opacity="0.5"/>
    </svg>);
}

// ---- retard d’une impulsion dans un câble : le câble et l’oscillogramme entrée / sortie, avec un repère de mesure déplaçable
const joli = x => { const p = Math.pow(10, Math.floor(Math.log10(x))), m = x / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };
export function SceneRetard({ d, v, t = 0, etroit = false, cur = null, onCur = null, montreTau = false, aria }) {
  const { W, fs, fl } = geom(etroit), H = etroit ? 330 : 360, x0 = etroit ? 54 : 100, x1 = etroit ? 386 : 740, tau = M.retard(d, v), tMax = joli(tau * 1.7), svgRef = useRef(null), dep = useRef(false);
  const xt = s => x0 + (s / tMax) * (x1 - x0), cyc = 62, ph = (t * 0.45) % 1.4, u = Math.min(1, ph), w = tMax * 0.05, yE = etroit ? 196 : 206, yS = etroit ? 276 : 296, hI = 38;
  const pos = x0 + u * (x1 - x0), nTicks = 5, bouge = e => { if (!onCur || !dep.current) return; const p = coordSvg(svgRef.current, e); onCur(Math.max(0, Math.min(tMax, ((p.X - x0) / (x1 - x0)) * tMax))); };
  const imp = (ys, t0, h, col) => <path d={`M${x0},${ys} L${xt(t0)},${ys} L${xt(t0)},${ys - h} L${xt(t0 + w)},${ys - h} L${xt(t0 + w)},${ys} L${x1},${ys}`} fill="none" stroke={col} strokeWidth="2.8" strokeLinejoin="round"/>;
  const unit = tMax < 1e-3 ? 1e-6 : 1e-3, nom = tMax < 1e-3 ? 'µs' : 'ms';
  return (
    <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="xa-svg" style={{ background: '#f8fafc', overflow: 'hidden', maxWidth: etroit ? 460 : 860 }} onPointerMove={bouge} onPointerUp={() => { dep.current = false; }} onPointerLeave={() => { dep.current = false; }}>
      <text x={14} y={22} fontSize={fl} fontWeight="800" fill={ORANGE}>Impulsion dans un câble de {d}{' '}m</text>
      <rect x={x0} y={cyc - 12} width={x1 - x0} height="24" rx="12" fill="#fed7aa" opacity="0.6" stroke={ORANGE} strokeWidth="1.6"/>
      <circle cx={x0 - 16} cy={cyc} r="9" fill={NOIR}/><rect x={x1 + 8} y={cyc - 9} width="16" height="18" rx="4" fill={VERT} stroke={NOIR} strokeWidth="2"/>
      <circle cx={pos} cy={cyc} r="8" fill={ROUGE} opacity={ph < 1 ? 1 : 0.15}/>
      <text x={x0 - 16} y={cyc + 30} textAnchor="middle" fontSize={fs} fontWeight="800" fill={NOIR}>émetteur</text><text x={x1 + 16} y={cyc + 30} textAnchor="middle" fontSize={fs} fontWeight="800" fill={NOIR}>récepteur</text>
      <text x={14} y={yE - hI - 16} fontSize={fs} fontWeight="800" fill={BLEU}>entrée</text><text x={14} y={yS - hI - 16} fontSize={fs} fontWeight="800" fill={VERT}>sortie</text>
      {imp(yE, 0, hI, BLEU)}{imp(yS, tau, hI * 0.8, VERT)}
      {Array.from({ length: nTicks + 1 }, (_, k) => { const s = (k / nTicks) * tMax; return <g key={k}><line x1={xt(s)} x2={xt(s)} y1={H - 30} y2={H - 24} stroke="#334155"/><text x={xt(s)} y={H - 10} textAnchor="middle" fontSize={fs - 1} fill={GRIS}>{M.fr(s / unit, tMax / unit < 10 ? 1 : 0)}</text></g>; })}
      <line x1={x0} x2={x1} y1={H - 30} y2={H - 30} stroke="#334155" strokeWidth="1.6"/><text x={x1} y={H - 36} textAnchor="end" fontSize={fs - 1} fontWeight="800" fill="#334155">temps ({nom})</text>
      {montreTau && <g><line x1={xt(0)} x2={xt(tau)} y1={yS + 14} y2={yS + 14} stroke={ROUGE} strokeWidth="2"/><text x={xt(tau / 2)} y={yS + 30} textAnchor="middle" fontSize={fs} fontWeight="800" fill={ROUGE}>τ = {M.fr(tau / unit, 2)}{' '}{nom}</text></g>}
      {cur != null && onCur && <g className="xa-poignee" onPointerDown={e => { e.currentTarget.setPointerCapture?.(e.pointerId); dep.current = true; bouge(e); }}>
        <rect x={xt(cur) - 20} y={yE - hI - 24} width="40" height={yS - yE + hI + 50} fill="#fff" opacity="0.001"/>
        <line x1={xt(cur)} x2={xt(cur)} y1={yE - hI - 20} y2={yS + 10} stroke={ROUGE} strokeWidth="2.2" strokeDasharray="6 4"/>
        <circle cx={xt(cur)} cy={yE - hI - 22} r={etroit ? 11 : 9} fill={ROUGE} stroke="#fff" strokeWidth="2"/>
        <text x={Math.min(x1 - 4, xt(cur) + 12)} y={yE - hI - 26} fontSize={fl} fontWeight="800" fill={ROUGE} textAnchor={xt(cur) > x1 - 90 ? 'end' : 'start'}>t = {M.fr(cur / unit, 2)}{' '}{nom}</text>
      </g>}
    </svg>);
}
