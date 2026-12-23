// Transposition de carbocation en écriture classique (formules topologiques, flèche courbe).
import { KIT } from "../commun";
import { CAS } from "./transpoModele";

const NOIR = '#0f172a', BRUN = '#9a3412', ROUGE = '#dc2626', BLEU = '#1d4ed8', CA = '#0284c7', CB = '#ea580c';
const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
const seg = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));
const SMOOTH = t => (1 - Math.cos(Math.PI * t)) / 2;
// ── Molécule animée : squelette C1–C2–C3–C4 + groupe qui migre de C3 vers C2 ──
const C = { 1: [30, 95], 2: [80, 65], 3: [130, 95], 4: [180, 65] };
const ME_BAS = [130, 140];
export default function TranspoPapier({ cas, v, u }) {
  const K = CAS[cas], G = K.groupe;
  const trans = v === 'B';
  // migration : u de 0,10 à 0,32 sur la voie B
  const m = trans ? SMOOTH(seg(u, 0.1, 0.32)) : 0;
  const gx = lerp(130, 80, m), gy = lerp(72, 36, m) - 14 * Math.sin(Math.PI * m);
  const plusSur3 = trans && m > 0.5;
  // capture par Br⁻
  const capt = trans ? seg(u, 0.55, 0.95) : seg(u, 0.4, 0.9);
  const cible = trans ? C[3] : C[2];
  const brx = lerp(trans ? 215 : 20, trans ? cible[0] + 34 : cible[0] - 30, SMOOTH(capt)), bry = lerp(trans ? 135 : 25, trans ? cible[1] + 26 : cible[1] - 24, SMOOTH(capt));
  const liaisonBr = capt > 0.98;
  const trait = (a, b, col = NOIR, w = 2.6, dash) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />;
  const posPlus = plusSur3 ? [C[3][0] + 14, C[3][1] + 16] : [C[2][0] - 16, C[2][1] - 10];
  const montrerPlus = !liaisonBr;
  // flèche courbe (doublet de la liaison C3–G vers C2⁺)
  const flecheOp = trans && u > 0.04 && u < 0.4 ? 1 : 0;
  return (
    <svg className="sans-zoom" viewBox="0 0 250 165" role="img" aria-label={`Animation de la transposition : migration de ${G} sur ${K.alcene}`} style={{ width: '100%', height: 200, display: 'block', background: '#fbfdff', borderRadius: 10 }}>
      {trait(C[1], C[2])}{trait(C[2], C[3])}{trait(C[3], C[4])}{trait(C[3], ME_BAS)}
      <text x={ME_BAS[0]} y={ME_BAS[1] + 14} fontSize={12} fontWeight="700" textAnchor="middle" fill={NOIR}>CH₃</text>
      {/* groupe qui migre (liaison pointillée pendant la migration) */}
      {trans && m > 0 && m < 1 ? <>{trait(C[3], [gx, gy], '#94a3b8', 1.8, '4 3')}{trait(C[2], [gx, gy], '#94a3b8', 1.8, '4 3')}</> : trans && m >= 1 ? trait(C[2], [80, 44], NOIR, 2.6) : trait(C[3], [130, 80], NOIR, 2.6)}
      <text x={gx} y={gy - 4} fontSize={13} fontWeight="800" textAnchor="middle" fill={BLEU}>{G}</text>
      {/* flèche courbe rouge : doublet de la liaison C3–G déplacé vers C2 */}
      {flecheOp > 0 && <g><path d="M 128,60 Q 105,28 88,44" fill="none" stroke={ROUGE} strokeWidth={2} /><polygon points="86,46 94,43 90,50" fill={ROUGE} /></g>}
      {/* charge */}
      {montrerPlus && <g><circle cx={posPlus[0]} cy={posPlus[1]} r={8} fill="white" stroke={ROUGE} /><text x={posPlus[0]} y={posPlus[1] + 4} fontSize={13} fontWeight="800" textAnchor="middle" fill={ROUGE}>+</text></g>}
      {/* Br⁻ */}
      <circle cx={brx} cy={bry} r={11} fill={liaisonBr ? '#fed7aa' : '#bfdbfe'} stroke={liaisonBr ? BRUN : BLEU} strokeWidth={2} />
      <text x={brx} y={bry + 4} fontSize={11} fontWeight="700" textAnchor="middle" fill={liaisonBr ? BRUN : BLEU}>{liaisonBr ? 'Br' : 'Br⁻'}</text>
      {liaisonBr && trait(cible, [brx, bry], BRUN, 2.6)}
      <text x={C[1][0]} y={C[1][1] + 16} fontSize={11} fill={KIT.txt2} textAnchor="middle">C1</text><text x={C[2][0] + 16} y={C[2][1] - 4} fontSize={11} fill={KIT.txt2} textAnchor="middle">C2</text>
      <text x={C[3][0] - 14} y={C[3][1] + 16} fontSize={11} fill={KIT.txt2} textAnchor="middle">C3</text><text x={C[4][0]} y={C[4][1] - 12} fontSize={11} fill={KIT.txt2} textAnchor="middle">C4</text>
    </svg>);
}

