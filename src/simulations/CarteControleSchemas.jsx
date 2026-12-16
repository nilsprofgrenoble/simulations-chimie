// Schémas des cartes « À retenir » de la simulation 430 « Carte de contrôle » (viewBox 300 de large, texte ≥ 12,5).
const BLEU = '#0369a1', ORANGE = '#ea580c', ORANGEF = '#c2410c', ROUGE = '#dc2626', VERT = '#15803d', GRIS = '#475569', INK = '#0f172a';
const halo = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 3, strokeLinejoin: 'round' };
const Cadre = ({ h, label, children }) => (
  <svg viewBox={`0 0 300 ${h}`} width="100%" role="img" aria-label={label} style={{ display: 'block', maxWidth: 320, margin: '0 auto' }}>
    <rect x="1.5" y="1.5" width="297" height={h - 3} rx="12" fill="#f8fafc" stroke="#e2e8f0"/>{children}</svg>);
const Fl = ({ x1, y1, x2, y2, c = GRIS }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = 8;
  return <g><line x1={x1} y1={y1} x2={x2 - Math.cos(a) * 6} y2={y2 - Math.sin(a) * 6} stroke={c} strokeWidth="2.2"/>
    <path d={`M${x2} ${y2} L${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)} z`} fill={c}/></g>;
};
// mini-carte : lignes à ±2 et ±3 (échelle 1 s = 14 unités autour de yc)
const MiniLignes = ({ x0, x1, yc, k = 14, noms = true }) => (<g>
  {[[3, ROUGE, null, 'LSA'], [2, ORANGE, '6 4', 'LSS'], [0, BLEU, null, 'm'], [-2, ORANGE, '6 4', 'LIS'], [-3, ROUGE, null, 'LIA']].map(([z, c, d, n]) => (
    <g key={n}><line x1={x0} x2={x1} y1={yc - z * k} y2={yc - z * k} stroke={c} strokeWidth="1.8" strokeDasharray={d || undefined}/>{noms && <text x={x1 + 4} y={yc - z * k + 4.5} fontSize="12.5" fontWeight="700" fill={c}>{n}</text>}</g>))}
</g>);
const Pt = ({ x, y, c = BLEU }) => <circle cx={x} cy={y} r="5" fill={c} stroke="#fff" strokeWidth="1.3"/>;

// 1. Le matériau de référence
export const SvgRetenirMR = () => (
  <Cadre h={182} label="Un matériau de référence de valeur connue est mesuré avec l’appareil ; on compare le résultat à la valeur attendue.">
    <rect x="22" y="40" width="20" height="10" rx="2" fill="#1e3a8a"/><path d="M18 52 h28 v62 a9 9 0 0 1 -9 9 h-10 a9 9 0 0 1 -9 -9 z" fill="#e0f2fe" stroke={BLEU} strokeWidth="1.5"/>
    <text x="32" y="140" textAnchor="middle" fontSize="13" fontWeight="700" fill={BLEU}>MR</text>
    <text x="34" y="156" textAnchor="middle" fontSize="12.5" fill={GRIS}>valeur</text><text x="34" y="170" textAnchor="middle" fontSize="12.5" fill={GRIS}>connue</text>
    <Fl x1={54} y1={82} x2={100} y2={82} c={GRIS}/>
    <rect x="104" y="56" width="88" height="54" rx="9" fill="#e2e8f0" stroke="#94a3b8"/><rect x="134" y="66" width="48" height="22" rx="4" fill="#0f172a"/><text x="158" y="82" textAnchor="middle" fontSize="12.5" fill="#a7f3d0">mg/L</text>
    <text x="148" y="130" textAnchor="middle" fontSize="12.5" fill={GRIS}>appareil à contrôler</text>
    <Fl x1={198} y1={82} x2={232} y2={82} c={GRIS}/>
    <text x="262" y="70" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>résultat</text><text x="262" y="88" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>≈ valeur</text><text x="262" y="106" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>connue ?</text>
    <text x="150" y="26" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={BLEU}>On contrôle l’appareil, pas l’échantillon</text>
  </Cadre>);

// 2. Les lignes de la carte
export const SvgRetenirLimites = () => (
  <Cadre h={196} label="Carte de contrôle : ligne centrale m, limites de surveillance à m plus ou moins 2 s, limites d’action à m plus ou moins 3 s.">
    <MiniLignes x0={20} x1={176} yc={92} k={20}/>
    {[[30, 0.4], [50, -0.8], [70, 1.1], [90, 0.2], [110, -1.3], [130, 0.7], [150, -0.3], [168, 1.4]].map(([x, z], i) => <Pt key={i} x={x} y={92 - z * 20}/>)}
    {[[3, 'm + 3 s', ROUGE], [2, 'm + 2 s', ORANGEF], [0, 'centre', BLEU], [-2, 'm − 2 s', ORANGEF], [-3, 'm − 3 s', ROUGE]].map(([z, t, c]) => <text key={t} x="236" y={92 - z * 20 + 4.5} fontSize="13" fontWeight="700" fill={c}>{t}</text>)}
    <text x="150" y="184" textAnchor="middle" fontSize="12.5" fill={GRIS}>surveillance : tirets orange · action : rouge</text>
  </Cadre>);

// 3. Pourquoi 2 s et 3 s : la loi normale
export const SvgRetenirCloche = () => {
  const xc = 150, k = 34, Y = 140, H = 96, pts = [];
  for (let z = -3.6; z <= 3.601; z += 0.1) pts.push(`${xc + z * k},${Y - H * Math.exp(-z * z / 2)}`);
  const aire = (a, b) => { const p = [`${xc + a * k},${Y}`]; for (let z = a; z <= b + 1e-9; z += 0.1) p.push(`${xc + z * k},${Y - H * Math.exp(-z * z / 2)}`); p.push(`${xc + b * k},${Y}`); return p.join(' '); };
  return (
    <Cadre h={196} label="Loi normale : environ 95 % des résultats entre m moins 2 s et m plus 2 s, 99,7 % entre m moins 3 s et m plus 3 s.">
      <polygon points={aire(-3, 3)} fill="#fde2e2"/><polygon points={aire(-2, 2)} fill="#dbeafe"/>
      <polyline points={pts.join(' ')} fill="none" stroke={BLEU} strokeWidth="2.2"/>
      <line x1="30" x2="270" y1={Y} y2={Y} stroke={GRIS}/>
      {[[-3, 'm − 3 s', ROUGE], [-2, 'm − 2 s', ORANGEF], [0, 'm', BLEU], [2, 'm + 2 s', ORANGEF], [3, 'm + 3 s', ROUGE]].map(([z, t, c]) => <g key={t}><line x1={xc + z * k} x2={xc + z * k} y1={Y} y2={Y + 6} stroke={c} strokeWidth="2"/></g>)}
      <text x={xc - 2 * k} y={Y + 21} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ORANGEF}>− 2 s</text><text x={xc + 2 * k} y={Y + 21} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ORANGEF}>+ 2 s</text>
      <text x={xc - 3 * k - 4} y={Y + 38} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ROUGE}>− 3 s</text><text x={xc + 3 * k + 4} y={Y + 38} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={ROUGE}>+ 3 s</text>
      <text x={xc} y={Y + 21} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={BLEU}>m</text>
      <text x={xc} y="96" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK} style={halo}>95 %</text>
      <text x={xc} y="26" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={INK}>99,7 % entre m − 3 s et m + 3 s</text>
    </Cadre>);
};

// 4. Un point hors des limites d'action
export const SvgRetenirAction = () => (
  <Cadre h={196} label="Un point au-delà de la limite d’action : on arrête les analyses, on cherche la cause, on corrige et on refait le matériau de référence.">
    <MiniLignes x0={20} x1={150} yc={96} noms={false}/>
    {[[30, 0.3], [48, -0.6], [66, 0.9], [84, 0.1], [102, -0.4]].map(([x, z], i) => <Pt key={i} x={x} y={96 - z * 14}/>)}
    <circle cx="124" cy={96 - 3.5 * 14} r="5.5" fill={ROUGE} stroke="#fff"/><circle cx="124" cy={96 - 3.5 * 14} r="10" fill="none" stroke={ROUGE} strokeWidth="2"/>
    <text x="85" y="30" textAnchor="middle" fontSize="13" fontWeight="700" fill={ROUGE}>hors action</text>
    {[['1. arrêter', 38], ['2. chercher la cause', 70], ['3. corriger', 102], ['4. refaire le MR', 134]].map(([t, y]) => <g key={t}><rect x="164" y={y - 17} width="126" height="26" rx="7" fill="#fff" stroke={ROUGE}/><text x="227" y={y} textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>{t}</text></g>)}
    <text x="150" y="182" textAnchor="middle" fontSize="12.5" fill={GRIS}>puis refaire les analyses douteuses</text>
  </Cadre>);

// 5. Suites de points : décalage et dérive
export const SvgRetenirSuites = () => (
  <Cadre h={196} label="Deux cartes : sept points du même côté de la ligne centrale (décalage), sept points qui montent sans arrêt (dérive). Les deux signalent une erreur systématique.">
    {[0, 1].map(c => {
      const x0 = c ? 160 : 16, zs = c ? [-1.5, -1, -0.5, 0.1, 0.6, 1.1, 1.6] : [0.6, 1.2, 0.4, 1.4, 0.8, 0.5, 1.1];
      return <g key={c}>
        {[[2, ORANGE, '6 4'], [0, BLEU, null], [-2, ORANGE, '6 4']].map(([z, col, d]) => <line key={z} x1={x0} x2={x0 + 124} y1={92 - z * 16} y2={92 - z * 16} stroke={col} strokeWidth="1.6" strokeDasharray={d || undefined}/>)}
        <rect x={x0 + 4} y={Math.min(...zs.map(z => 92 - z * 16)) - 9} width="116" height={(Math.max(...zs) - Math.min(...zs)) * 16 + 18} rx="8" fill="#fee2e2" fillOpacity="0.6" stroke={ROUGE} strokeDasharray="4 3"/>
        <polyline points={zs.map((z, i) => `${x0 + 14 + i * 16},${92 - z * 16}`).join(' ')} fill="none" stroke="#94a3b8"/>
        {zs.map((z, i) => <Pt key={i} x={x0 + 14 + i * 16} y={92 - z * 16}/>)}
        <text x={x0 + 62} y="150" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>{c ? '7 points qui montent' : '7 points du même côté'}</text>
        <text x={x0 + 62} y="168" textAnchor="middle" fontSize="12.5" fill={GRIS}>{c ? 'dérive' : 'décalage'}</text>
      </g>;
    })}
    <text x="150" y="24" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={ROUGE}>Hors contrôle sans point hors limites</text>
    <text x="150" y="188" textAnchor="middle" fontSize="12.5" fill={GRIS}>erreur systématique à corriger</text>
  </Cadre>);

// 6. Le cycle du contrôle
export const SvgRetenirCycle = () => (
  <Cadre h={206} label="Cycle : mesurer le matériau de référence, le placer sur la carte ; sous contrôle, on analyse les échantillons ; sinon on cherche la cause, on corrige et on refait le matériau de référence.">
    <rect x="16" y="18" width="128" height="34" rx="9" fill="#e0f2fe" stroke={BLEU}/><text x="80" y="40" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>mesurer le MR</text>
    <Fl x1={80} y1={54} x2={80} y2={78}/>
    <rect x="16" y="80" width="128" height="34" rx="9" fill="#fff" stroke={GRIS}/><text x="80" y="102" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>règles OK ?</text>
    <Fl x1={146} y1={97} x2={176} y2={97} c={VERT}/><text x="161" y="88" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={VERT}>oui</text>
    <rect x="178" y="80" width="112" height="34" rx="9" fill="#dcfce7" stroke={VERT}/><text x="234" y="96" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={INK}>analyser les</text><text x="234" y="110" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={INK}>échantillons</text>
    <Fl x1={80} y1={116} x2={80} y2={140} c={ROUGE}/><text x="92" y="133" fontSize="12.5" fontWeight="700" fill={ROUGE}>non</text>
    <rect x="16" y="142" width="128" height="44" rx="9" fill="#fef2f2" stroke={ROUGE}/><text x="80" y="160" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={INK}>chercher la cause,</text><text x="80" y="176" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={INK}>corriger</text>
    <path d="M146 164 H 290 V 35 H 152" fill="none" stroke={ROUGE} strokeWidth="2" strokeDasharray="5 4"/><path d="M146 35 l9 -5 v10 z" fill={ROUGE}/>
    <text x="218" y="158" textAnchor="middle" fontSize="12.5" fill={GRIS}>puis refaire le MR</text>
  </Cadre>);
