// Papier millimétré et axes du pari dessiné : les mêmes sur le graphique de l'élève (PariDessine) et sur celui de la classe (ParisClasse)
import { W, H, mx, my, bas, dr, echelles } from './pariGeometrie';

const grad = v => String(Math.round(v * 100) / 100).replace('.', ',');
const suite = (n, pas) => Array.from({ length: Math.floor(n / pas + 1e-9) + 1 }, (_, i) => i * pas);

export function PariPapier({ xMax, yMax, pasX, pasY, nomX, nomY, unY, gradX = grad, gradY = grad, zones, repere }) {
  const { X, Y } = echelles(xMax, yMax);
  return (<>
    {zones?.map(z => <g key={z.nom}><rect x={X(z.de)} y={my} width={X(z.a) - X(z.de)} height={bas - my} fill={z.couleur} opacity="0.55"/><text x={X((z.de + z.a) / 2)} y={my + 20} fontSize="18" fontWeight="700" textAnchor="middle" fill="#334155">{z.nom}</text></g>)}
    {suite(xMax, pasX / 5).map(v => <line key={`a${v}`} x1={X(v)} y1={my} x2={X(v)} y2={bas} stroke="#f1f5f9"/>)}
    {suite(yMax, pasY / 2).map(v => <line key={`b${v}`} x1={mx} y1={Y(v)} x2={W - dr} y2={Y(v)} stroke="#f1f5f9"/>)}
    {suite(xMax, pasX).map(v => <g key={`c${v}`}><line x1={X(v)} y1={my} x2={X(v)} y2={bas} stroke="#dbe4ee"/><text x={X(v)} y={bas + 22} fontSize="17" textAnchor="middle" fill="#334155">{gradX(v)}</text></g>)}
    {suite(yMax, pasY).map(v => <g key={`d${v}`}><line x1={mx} y1={Y(v)} x2={W - dr} y2={Y(v)} stroke="#dbe4ee"/><text x={mx - 8} y={Y(v) + 6} fontSize="17" textAnchor="end" fill="#334155">{gradY(v)}</text></g>)}
    {repere && <g><path d={`M${suite(xMax, xMax / 100).map(x => `${X(x).toFixed(1)},${Y(repere.f(x)).toFixed(1)}`).join('L')}`} fill="none" stroke={repere.couleur} strokeWidth="3.4"/><text x={X(xMax * 0.05)} y={Y(repere.f(0)) - 10} fontSize="17" fontWeight="700" fill={repere.couleur}>{repere.nom}</text></g>}
    <path d={`M${mx},${my}V${bas}H${W - dr}`} fill="none" stroke="#64748b" strokeWidth="1.6"/>
    <text x={(mx + W - dr) / 2} y={H - 11} fontSize="17" textAnchor="middle" fill="#334155">{nomX}</text>
    <text x={yMax >= 100 ? 12 : 16} y={(my + bas) / 2} fontSize="17" fill="#334155" transform={`rotate(-90 ${yMax >= 100 ? 12 : 16} ${(my + bas) / 2})`} textAnchor="middle">{nomY}{unY ? ` (${unY})` : ''}</text>
  </>);
}
