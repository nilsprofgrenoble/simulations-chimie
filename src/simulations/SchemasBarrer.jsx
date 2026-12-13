import { useId } from 'react';
import { KIT } from '../commun';

// Schémas des exercices ANA « Barrer, comparer, conclure » (barrerFluidesExos.js) : points 1 et 2, sens de l'écoulement,
// et seulement ce qui sert à décider quels termes se barrent (altitude, diamètre, repos).
const TR = '#334155', EAU = '#bfdbfe', BLEU = '#2563eb', GRIS = '#64748b';
const boite = { background: 'white', border: `1px solid ${KIT.bord}`, borderRadius: 8, padding: 6 };
const Fl = ({ id, c }) => <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={c}/></marker>;
const Point = ({ x, y, n, dx = 0, dy = -12 }) => (
  <g><circle cx={x} cy={y} r="5" fill="#dc2626" stroke="white" strokeWidth="1.5"/>
    <text x={x + dx} y={y + dy} fontSize="16" fontWeight="800" textAnchor="middle" fill="#b91c1c">{n}</text></g>);

function Horizontale({ u, d1, d2, t1, t2 }) {
  // d1, d2 : demi-hauteurs dessinées ; t1, t2 : diamètres affichés
  const y = 92, xa = 20, xb = 150, xc = 200, xd = 340;
  return <>
    <path d={`M${xa},${y - d1} L${xb},${y - d1} L${xc},${y - d2} L${xd},${y - d2} L${xd},${y + d2} L${xc},${y + d2} L${xb},${y + d1} L${xa},${y + d1} Z`} fill={EAU} opacity="0.6"/>
    <path d={`M${xa},${y - d1} L${xb},${y - d1} L${xc},${y - d2} L${xd},${y - d2} M${xa},${y + d1} L${xb},${y + d1} L${xc},${y + d2} L${xd},${y + d2}`} fill="none" stroke={TR} strokeWidth="3" strokeLinejoin="round"/>
    <line x1="40" y1={y + d1 / 2} x2="100" y2={y + d1 / 2} stroke={BLEU} strokeWidth="2.5" markerEnd={`url(#${u}b)`}/>
    <line x1="235" y1={y + d2 / 2} x2="295" y2={y + d2 / 2} stroke={BLEU} strokeWidth="2.5" markerEnd={`url(#${u}b)`}/>
    <line x1="20" y1={y} x2="340" y2={y} stroke={GRIS} strokeWidth="1.2" strokeDasharray="5 4"/>
    <Point x={70} y={y} n="1" dy={-d1 - 10}/><Point x={270} y={y} n="2" dy={-d2 - 10}/>
    <text x="80" y={y + d1 + 22} fontSize="13.5" textAnchor="middle" fill="#0f172a">diamètre {t1}</text>
    <text x="270" y={y + d2 + 22} fontSize="13.5" textAnchor="middle" fill="#0f172a">diamètre {t2}</text>
    <text x="340" y="20" fontSize="12.5" textAnchor="end" fill={GRIS}>conduite horizontale</text>
  </>;
}

export function SchemaBarrer({ cas = 'reducteur' }) {
  const u = useId().replace(/:/g, '');
  const label = {
    reducteur: 'Conduite horizontale dont le diamètre passe de 40 mm au point 1 à 25 mm au point 2 ; les deux points sont à la même altitude',
    elargissement: 'Conduite horizontale dont le diamètre passe de 20 mm au point 1 à 50 mm au point 2 ; les deux points sont à la même altitude',
    montee: 'Conduite de diamètre constant qui monte du point 1 au point 2, situé 5 m plus haut',
    repos: 'Cuve d’eau au repos ; les points 1 et 2 sont à la même profondeur',
    pertes: 'Longue conduite horizontale de diamètre constant, du point 1 au point 2',
  }[cas];
  return (
    <div style={boite} data-schema="barrer">
      <svg viewBox="0 0 360 200" role="img" aria-label={label} style={{ width: '100%', maxWidth: 440, display: 'block', margin: '0 auto' }}>
        <defs><Fl id={`${u}b`} c={BLEU}/><Fl id={`${u}g`} c="#0f172a"/></defs>
        {cas === 'reducteur' && <Horizontale u={u} d1={38} d2={22} t1="40 mm" t2="25 mm"/>}
        {cas === 'elargissement' && <Horizontale u={u} d1={16} d2={40} t1="20 mm" t2="50 mm"/>}
        {cas === 'pertes' && <>
          <rect x="20" y="76" width="320" height="32" fill={EAU} opacity="0.6"/>
          <path d="M20,76 L340,76 M20,108 L340,108" fill="none" stroke={TR} strokeWidth="3"/>
          <text x="180" y="40" fontSize="12.5" textAnchor="middle" fill={GRIS}>longue conduite (plusieurs dizaines de mètres)</text>
          <line x1="110" y1="92" x2="160" y2="92" stroke={BLEU} strokeWidth="2.5" markerEnd={`url(#${u}b)`}/>
          <line x1="200" y1="92" x2="250" y2="92" stroke={BLEU} strokeWidth="2.5" markerEnd={`url(#${u}b)`}/>
          <Point x={60} y={92} n="1" dy={-26}/><Point x={300} y={92} n="2" dy={-26}/>
          <text x="180" y="136" fontSize="13.5" textAnchor="middle" fill="#0f172a">diamètre constant, conduite horizontale</text>
          <text x="180" y="158" fontSize="13" textAnchor="middle" fill="#b45309">frottements de l’eau sur les parois : pertes de charge</text>
        </>}
        {cas === 'montee' && <>
          <path d="M30,170 L60,170 L270,52 L330,52" fill="none" stroke={TR} strokeWidth="24" strokeLinejoin="round"/>
          <path d="M30,170 L60,170 L270,52 L330,52" fill="none" stroke={EAU} strokeWidth="18" strokeLinejoin="round"/>
          <line x1="120" y1="128" x2="165" y2="103" stroke={BLEU} strokeWidth="2.5" markerEnd={`url(#${u}b)`}/>
          <Point x={45} y={170} n="1" dy={-16}/><Point x={310} y={52} n="2" dy={-16}/>
          <line x1="45" y1="170" x2="350" y2="170" stroke={GRIS} strokeWidth="1.2" strokeDasharray="5 4"/>
          <line x1="310" y1="52" x2="350" y2="52" stroke={GRIS} strokeWidth="1.2" strokeDasharray="5 4"/>
          <line x1="342" y1="56" x2="342" y2="166" stroke="#0f172a" strokeWidth="1.5" markerStart={`url(#${u}g)`} markerEnd={`url(#${u}g)`}/>
          <text x="336" y="116" fontSize="14" textAnchor="end" fill="#0f172a">5 m</text>
          <text x="215" y="150" fontSize="13.5" textAnchor="middle" fill="#0f172a">diamètre constant</text>
        </>}
        {cas === 'repos' && <>
          <rect x="40" y="52" width="220" height="128" fill={EAU}/>
          <path d="M40,24 L40,180 L260,180 L260,24" fill="none" stroke={TR} strokeWidth="3"/>
          <line x1="40" y1="52" x2="260" y2="52" stroke={BLEU} strokeWidth="1.5"/>
          <text x="150" y="42" fontSize="12.5" textAnchor="middle" fill={GRIS}>surface libre</text>
          <line x1="40" y1="125" x2="260" y2="125" stroke={GRIS} strokeWidth="1.2" strokeDasharray="5 4"/>
          <Point x={65} y={125} n="1"/><Point x={235} y={125} n="2"/>
          <text x="150" y="160" fontSize="13.5" textAnchor="middle" fill="#1e3a8a">eau au repos</text>
          <line x1="280" y1="54" x2="280" y2="123" stroke="#0f172a" strokeWidth="1.5" markerStart={`url(#${u}g)`} markerEnd={`url(#${u}g)`}/>
          <text x="288" y="93" fontSize="12.5" fill="#0f172a">même</text><text x="288" y="108" fontSize="12.5" fill="#0f172a">profondeur</text>
        </>}
        <text x="180" y="196" fontSize="11.5" textAnchor="middle" fill={GRIS}>schéma non à l’échelle</text>
      </svg>
    </div>);
}
