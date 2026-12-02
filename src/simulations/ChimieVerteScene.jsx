import * as M from "./chimieVerteModele";

// Scène de la simulation 353 : bilan de masse d’une voie de synthèse (réactifs engagés → produit voulu + déchets), pour obtenir 10 g de produit.
// Les deux colonnes ont la même hauteur (conservation de la masse). Vert : produit voulu ; orange : sous-produits imposés par l’équation (ils fixent UA) ;
// jaune pâle : matière perdue faute de rendement (elle fixe R). UA et R sont indépendants.
const GRIS = '#475569', VERT = '#15803d', ORANGE = '#c2410c', PALE = '#fde68a', BLEU = '#0369a1';
const HALO = { stroke: '#f8fafc', strokeWidth: 3.5, paintOrder: 'stroke' };
const M_PROD = 10;                                           // g de produit visé

export function SceneBilanMasse({ voie, R = 100, anim = true, etroit = false, jUA = true, jR = true, noms = true, aria }) {
  const v = M.VOIES[voie], W = etroit ? 360 : 800, H = etroit ? 536 : 486, fs = etroit ? 13 : 14;
  const total = M.reactifsPour(v, M_PROD, R), sousM = v.sous.reduce((s, [k, n]) => s + n * M.ESPECES[k].M, 0) * M_PROD / M.masseProduit(v), perte = Math.max(0, total - M_PROD - sousM);
  const yb = H - 126, ECHELLE = Math.min(18, (yb - 104) / M.reactifsPour(v, M_PROD, 50)), wB = etroit ? 126 : 150, xL = etroit ? 14 : 70, xR = W - wB - (etroit ? 14 : 70);
  // colonne gauche : réactifs empilés (de bas en haut)
  let yy = yb; const gauche = v.reactifs.map(([k, n]) => { const m = total * n * M.ESPECES[k].M / M.masseReactifs(v), h = m * ECHELLE; yy -= h; return { k, m, h, y: yy }; });
  const droite = [{ lib: 'produit voulu', m: M_PROD, c: VERT, f: M.ESPECES[v.produit].f }, ...v.sous.map(([k, n]) => ({ lib: 'sous-produit', m: n * M.ESPECES[k].M * M_PROD / M.masseProduit(v), c: ORANGE, f: M.ESPECES[k].f })), ...(perte > 0.05 ? [{ lib: 'perte (rendement)', m: perte, c: '#ca8a04', f: '', pale: true }] : [])];
  let y2 = yb; const dr = droite.map(b => { const h = b.m * ECHELLE; y2 -= h; return { ...b, h, y: y2 }; });
  const cx = W / 2, UAv = M.UA(v);
  const bloc = (x, b, col, txt, pale) => (
    <g key={txt + b.y}><rect x={x} y={b.y} width={wB} height={Math.max(2, b.h)} rx="4" fill={pale ? PALE : col} stroke={pale ? '#ca8a04' : '#fff'} strokeWidth="1.5" opacity={pale ? 1 : 0.92}/>
      {b.h >= 30 ? <text x={x + wB / 2} y={b.y + b.h / 2 + 5} textAnchor="middle" fontSize={etroit ? fs - 1 : fs} fontWeight="800" fill={pale ? '#713f12' : '#fff'}>{txt}</text> : null}</g>);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} style={{ background: '#f8fafc', display: 'block', width: '100%', maxWidth: etroit ? 380 : 700, margin: '0 auto', overflow: 'hidden' }}>
      <text x={14} y={24} fontSize={fs + 1} fontWeight="800" fill={VERT}>Pour obtenir 10 g de produit voulu</text>
      {noms && <text x={14} y={46} fontSize={fs - 1} fill={GRIS}>{v.nom} ({v.type})</text>}
      <text x={xL + wB / 2} y={yb + 20} textAnchor="middle" fontSize={fs} fontWeight="800" fill={GRIS}>réactifs engagés</text>
      <text x={xR + wB / 2} y={yb + 20} textAnchor="middle" fontSize={fs} fontWeight="800" fill={GRIS}>ce qui se forme</text>
      <text x={xL + wB / 2} y={yb + 38} textAnchor="middle" fontSize={fs} fill={GRIS}>{M.fr(total, 1)} g</text>
      <text x={xR + wB / 2} y={yb + 38} textAnchor="middle" fontSize={fs} fill={GRIS}>{M.fr(total, 1)} g</text>
      {gauche.map(b => bloc(xL, b, BLEU, `${M.ESPECES[b.k].f} · ${M.fr(b.m, 1)} g`, false))}
      {gauche.filter(b => b.h < 30).map(b => <text key={b.k} x={xL + wB + 6} y={b.y + 5} fontSize={fs - 1} fontWeight="700" fill={BLEU} {...HALO}>{M.ESPECES[b.k].f} · {M.fr(b.m, 1)} g</text>)}
      <g>{anim && <animateTransform attributeName="transform" type="translate" from={`${-(xR - xL) * 0.5} 0`} to="0 0" dur="1.1s" fill="freeze"/>}
        {anim && <animate attributeName="opacity" from="0" to="1" dur="1.1s" fill="freeze"/>}
        {dr.map(b => bloc(xR, b, b.c, b.f ? `${b.f} · ${M.fr(b.m, 1)} g` : `${M.fr(b.m, 1)} g`, b.pale))}
        {dr.filter(b => b.h < 30 && b.m > 0.01).map(b => <text key={b.lib + b.y} x={xR - 6} y={b.y + 5} textAnchor="end" fontSize={fs - 1} fontWeight="700" fill={b.c} {...HALO}>{b.f} · {M.fr(b.m, 1)} g</text>)}</g>
      <g transform={`translate(0 80)`}><line x1={xL + wB + 24} x2={xR - 24} y1="0" y2="0" stroke={GRIS} strokeWidth="3"/><polygon points={`${xR - 24},-8 ${xR - 24},8 ${xR - 10},0`} fill={GRIS}/>
        {anim && [0, 1, 2].map(i => <circle key={i} cy="0" r="4" fill={BLEU}><animate attributeName="cx" from={xL + wB + 24} to={xR - 24} dur="1.6s" begin={`${i * 0.5}s`} repeatCount="indefinite"/></circle>)}
        {v.cat && <text x={cx} y="-14" textAnchor="middle" fontSize={fs - 1} fill={GRIS}>{v.cat}</text>}</g>
      <g transform={`translate(${etroit ? 14 : 70} ${yb + 62})`}>
        {jUA && <g><text x="0" y="0" fontSize={fs} fontWeight="800" fill={VERT}>Utilisation atomique UA = {M.fr(UAv, 1)} %</text>
          <rect x="0" y="7" width={W - (etroit ? 28 : 140)} height="14" rx="7" fill="#e2e8f0"/><rect x="0" y="7" width={(W - (etroit ? 28 : 140)) * Math.min(1, UAv / 100)} height="14" rx="7" fill={VERT}/></g>}
        {jR && <g transform="translate(0 44)"><text x="0" y="0" fontSize={fs} fontWeight="800" fill="#a16207">Rendement R = {M.fr(R, 0)} %</text>
          <rect x="0" y="7" width={W - (etroit ? 28 : 140)} height="14" rx="7" fill="#e2e8f0"/><rect x="0" y="7" width={(W - (etroit ? 28 : 140)) * R / 100} height="14" rx="7" fill="#ca8a04"/></g>}</g>
    </svg>);
}
