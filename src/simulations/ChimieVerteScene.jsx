import * as M from "./chimieVerteModele";

// Scène de la simulation 353 : « 100 billes » = 100 % de la masse des réactifs engagés pour obtenir 10 g de produit voulu.
// À gauche : réactifs (bleus). Les billes traversent le réacteur et se rangent à droite : vert = produit voulu, orange = sous-produits imposés par l’équation (ils fixent UA),
// jaune = matière perdue faute de rendement (elle fixe R). UA et R sont indépendants. Toucher le réacteur relance l’animation.
const GRIS = '#475569', VERT = '#15803d', ORANGE = '#c2410c', JAUNE = '#a16207', BLEU = '#0369a1';
const C_VERT = '#16a34a', C_ORANGE = '#ea580c', C_JAUNE = '#facc15', C_REACT = ['#0369a1', '#38bdf8'];
const M_PROD = 10;                                           // g de produit visé

export function SceneBilanMasse({ voie, R = 100, anim = true, etroit = false, jUA = true, jR = true, noms = true, aria, onLancer }) {
  const v = M.VOIES[voie], W = etroit ? 360 : 800, fs = etroit ? 12.5 : 14;
  const total = M.reactifsPour(v, M_PROD, R), sousM = v.sous.reduce((s, [k, n]) => s + n * M.ESPECES[k].M, 0) * M_PROD / M.masseProduit(v), perte = Math.max(0, total - M_PROD - sousM);
  // 100 billes : réparties par masse
  const nV = Math.round(M_PROD / total * 100), nO = Math.min(100 - nV, Math.round(sousM / total * 100)), nJ = 100 - nV - nO;
  const D = etroit ? 13 : 22, RB = etroit ? 5.2 : 8.8, G = 10 * D, gy0 = etroit ? 78 : 96, xL = etroit ? 16 : 60, xR = W - G - (etroit ? 16 : 60);
  const slot = (x0, i) => [x0 + (i % 10) * D + D / 2, gy0 + G - Math.floor(i / 10) * D - D / 2];
  // réactifs : nombre de billes par réactif (masse), somme = 100
  let cum = 0; const reac = v.reactifs.map(([k, n], j) => { const m = total * n * M.ESPECES[k].M / M.masseReactifs(v); const b = j === v.reactifs.length - 1 ? 100 - cum : Math.round(m / total * 100); cum += b; return { k, m, b, c: C_REACT[j % 2] }; });
  const couleurs = []; reac.forEach(r => { for (let i = 0; i < r.b; i++) couleurs.push(r.c); });
  const sortie = [...Array(nV).fill(C_VERT), ...Array(nO).fill(C_ORANGE), ...Array(nJ).fill(C_JAUNE)];
  const cx = W / 2, cyR = gy0 + G / 2, UAv = M.UA(v), pas = etroit ? 0.02 : 0.022;
  const billes = couleurs.map((c0, i) => {
    const [x0, y0] = slot(xL, i), [x1, y1] = slot(xR, i), dx = x1 - x0, dy = y1 - y0, fin = sortie[i];
    const d = 1.5, t0 = 0.3 + i * pas;
    return anim
      ? <circle key={i} cx={x0} cy={y0} r={RB} fill={c0} stroke="#fff" strokeWidth="1">
        <animateMotion path={`M0 0 Q ${dx / 2} ${Math.min(0, dy) - 46} ${dx} ${dy}`} dur={`${d}s`} begin={`${t0}s`} fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.4 0 0.3 1"/>
        <animate attributeName="fill" values={`${c0};${fin}`} keyTimes="0;0.5" calcMode="discrete" dur={`${d}s`} begin={`${t0}s`} fill="freeze"/></circle>
      : <circle key={i} cx={x1} cy={y1} r={RB} fill={fin} stroke="#fff" strokeWidth="1"/>;
  });
  const fantomes = couleurs.map((c0, i) => { const [x0, y0] = slot(xL, i); return <circle key={`f${i}`} cx={x0} cy={y0} r={RB} fill="none" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2 2"/>; });
  const groupes = [{ lib: M.ESPECES[v.produit].f, m: M_PROD, c: C_VERT, t: VERT }, ...v.sous.map(([k, n]) => ({ lib: M.ESPECES[k].f, m: n * M.ESPECES[k].M * M_PROD / M.masseProduit(v), c: C_ORANGE, t: ORANGE })), ...(perte > 0.05 ? [{ lib: etroit ? 'perte' : 'perte (rendement)', m: perte, c: C_JAUNE, t: JAUNE }] : [])];
  const ly = gy0 + G + 44, pasL = etroit ? 17 : 20;
  const legende = (x, lignes) => lignes.map((l, j) => <g key={l.lib + j}><circle cx={x + 6} cy={ly + j * pasL - 4} r="5.5" fill={l.c}/><text x={x + 17} y={ly + j * pasL} fontSize={fs - (etroit ? 1 : 0)} fontWeight="700" fill={l.t}>{l.lib} · {M.fr(l.m, 1)} g</text></g>);
  const lignesG = reac.map(r => ({ lib: M.ESPECES[r.k].f, m: r.m, c: r.c, t: BLEU }));
  const Hbarres = (jUA ? 44 : 0) + (jR ? 44 : 0), yBar = ly + Math.max(lignesG.length, groupes.length) * pasL + 14, H = yBar + Hbarres + 8;
  const wBar = W - (etroit ? 32 : 140), xBar = etroit ? 16 : 70;
  const reacteur = etroit
    ? { x: cx - 24, y: cyR - 24, w: 48, h: 48 } : { x: cx - 55, y: cyR - 55, w: 110, h: 110 };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} style={{ background: '#f8fafc', display: 'block', width: '100%', maxWidth: etroit ? 380 : 700, margin: '0 auto', overflow: 'hidden' }}>
      <text x={14} y={24} fontSize={fs + 1} fontWeight="800" fill={VERT}>Pour obtenir 10 g de produit voulu</text>
      {noms && <text x={14} y={etroit ? 42 : 46} fontSize={fs - 1} fill={GRIS}>{v.nom} ({v.type})</text>}
      <text x={xL + G / 2} y={gy0 - 12} textAnchor="middle" fontSize={fs} fontWeight="800" fill={GRIS}>réactifs engagés</text>
      <text x={xR + G / 2} y={gy0 - 12} textAnchor="middle" fontSize={fs} fontWeight="800" fill={GRIS}>ce qui se forme</text>
      {[xL, xR].map(x => <rect key={x} x={x - 4} y={gy0 - 4} width={G + 8} height={G + 8} rx="10" fill="#fff" stroke="#cbd5e1" strokeWidth="1.5"/>)}
      <text x={xL + G / 2} y={gy0 + G + 26} textAnchor="middle" fontSize={fs} fill={GRIS}>{M.fr(total, 1)} g = 100 billes</text>
      <text x={xR + G / 2} y={gy0 + G + 26} textAnchor="middle" fontSize={fs} fill={GRIS}>{M.fr(total, 1)} g (même masse)</text>
      {fantomes}
      {/* tuyaux et réacteur */}
      <line x1={xL + G + 8} x2={reacteur.x} y1={cyR} y2={cyR} stroke="#94a3b8" strokeWidth="4" strokeLinecap="round"/>
      <line x1={reacteur.x + reacteur.w} x2={xR - 8} y1={cyR} y2={cyR} stroke="#94a3b8" strokeWidth="4" strokeLinecap="round"/>
      <g role="button" tabIndex={0} aria-label="Relancer la réaction" onClick={onLancer} onKeyDown={e => { if (onLancer && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onLancer(); } }} style={{ cursor: onLancer ? 'pointer' : 'default', outline: 'none' }}>
        <rect x={reacteur.x} y={reacteur.y} width={reacteur.w} height={reacteur.h} rx={etroit ? 10 : 16} fill="#e0f2fe" stroke={BLEU} strokeWidth="2.5"/>
        <circle cx={cx} cy={cyR - (etroit ? 0 : 8)} r={etroit ? 13 : 24} fill="none" stroke={BLEU} strokeWidth="3" strokeDasharray={etroit ? '6 5' : '10 7'}>
          {anim && <animateTransform attributeName="transform" type="rotate" from={`0 ${cx} ${cyR - (etroit ? 0 : 8)}`} to={`360 ${cx} ${cyR - (etroit ? 0 : 8)}`} dur="4s" repeatCount="indefinite"/>}</circle>
        {!etroit && <text x={cx} y={cyR + 38} textAnchor="middle" fontSize="12.5" fontWeight="800" fill={BLEU}>{onLancer ? '▶ relancer' : 'réaction'}</text>}
        {etroit && onLancer && <text x={cx} y={cyR + 40} textAnchor="middle" fontSize="11" fontWeight="800" fill={BLEU}>▶</text>}
      </g>
      {v.cat && <text x={cx} y={reacteur.y - 8} textAnchor="middle" fontSize={etroit ? 10.5 : fs - 2} fill={GRIS}>{etroit ? 'cat. ' + v.cat.replace(' (catalyseur)', '') : v.cat}</text>}
      {billes}
      {legende(xL, lignesG)}{legende(xR, groupes)}
      <g transform={`translate(${xBar} ${yBar})`}>
        {jUA && <g><text x="0" y="0" fontSize={fs} fontWeight="800" fill={VERT}>Utilisation atomique UA = {M.fr(UAv, 1)} %</text>
          <rect x="0" y="7" width={wBar} height="14" rx="7" fill="#e2e8f0"/><rect x="0" y="7" width={wBar * Math.min(1, UAv / 100)} height="14" rx="7" fill={VERT}/></g>}
        {jR && <g transform={`translate(0 ${jUA ? 44 : 0})`}><text x="0" y="0" fontSize={fs} fontWeight="800" fill={JAUNE}>Rendement R = {M.fr(R, 0)} %</text>
          <rect x="0" y="7" width={wBar} height="14" rx="7" fill="#e2e8f0"/><rect x="0" y="7" width={wBar * R / 100} height="14" rx="7" fill="#ca8a04"/></g>}</g>
    </svg>);
}
