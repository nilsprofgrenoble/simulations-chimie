// Famille REA (calculs) de la simulation 217 « Courbes d'écoulement et de viscosité : lire un rhéogramme » (BTS MDC).
// Préfixe d'identifiants : rhc- ; domaine « Rhéologie ». Branchée dans AtelierRealiserBanque.jsx (FAMILLES).
// Capacités : viscosité dynamique η = τ / γ̇ (conversions Pa·s / mPa·s), comparaison de viscosités à deux gradients,
// thixotropie (perte relative de viscosité entre aller et retour), viscosité cinématique ν = η / ρ.
// Les réponses sont calculées à partir des valeurs AFFICHÉES (donnée arrondie avant le calcul).

import { avecIndices, Frac } from '../commun';
import { tauHB } from './rheoCourbesModele.js';

const NB = ' ';
const tire = (t) => t[Math.floor(Math.random() * t.length)];
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (n) => String(n).split('').map((c) => SUP[c] ?? c).join('');
function nb(x, cs = 3) {
  if (!isFinite(x)) return '—';
  if (x === 0) return '0';
  const r = Number(x.toPrecision(cs));
  const e = Math.floor(Math.log10(Math.abs(r)));
  if (e < -3 || e > 5) return `${(r / Math.pow(10, e)).toFixed(cs - 1).replace('.', ',')}${NB}×${NB}10${sup(e)}`;
  const d = Math.max(0, cs - 1 - e);
  return r.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false });
}
const arr3 = (x) => Number(x.toPrecision(3));

// Produits à masse volumique connue (kg/m³) pour la viscosité cinématique : η en mPa·s à 20 °C, ordres de grandeur.
const LIQUIDES = [
  { nom: 'une huile de silicone', eta: 20, rho: 950 },
  { nom: 'une huile de tournesol', eta: 60, rho: 920 },
  { nom: 'un sirop', eta: 150, rho: 1300 },
  { nom: 'du glycérol', eta: 1400, rho: 1260 },
];


// Schéma du rhéogramme : courbe d’écoulement τ(γ̇) du produit mesuré, avec les deux points de mesure ; la pente de chaque segment issu de l’origine est la viscosité η = frac(τ|γ̇).
function FigureRheogramme({ ga, ta, gb, tb, p }) {
  const W = 320, H = 190, x0 = 46, y0 = 150, w = 250, h = 125, gmax = gb * 1.15, tmax = Math.max(ta, tb) * 1.3;
  const X = (g) => x0 + (g / gmax) * w, Y = (tau) => y0 - (tau / tmax) * h;
  const pts = Array.from({ length: 41 }, (_, i) => { const g = (i / 40) * gmax; return `${X(g).toFixed(1)},${Y(tauHB(g, p)).toFixed(1)}`; }).join(' ');
  const pt = (g, tau, nom, dx, dy) => <g key={nom}>
    <line x1={x0} y1={y0} x2={X(g)} y2={Y(tau)} stroke="#94a3b8" strokeDasharray="4 3"/>
    <circle cx={X(g)} cy={Y(tau)} r="4" fill="#b45309"/>
    <text x={X(g) + dx} y={Y(tau) + dy} fontSize="12" fill="#0f172a" textAnchor={dx < 0 ? 'end' : 'start'}>{nom}</text>
  </g>;
  return <figure style={{ margin: 0, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, padding: 8 }}>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Courbe d’écoulement du produit avec deux points de mesure A et B" style={{ width: '100%', maxWidth: 420, display: 'block', margin: '0 auto' }}>
      <line x1={x0} y1={y0} x2={x0 + w + 8} y2={y0} stroke="#334155"/><line x1={x0} y1={y0} x2={x0} y2={y0 - h - 8} stroke="#334155"/>
      <text x={x0 + w} y={y0 + 18} fontSize="12" textAnchor="end" fill="#334155">γ̇ (s⁻¹)</text>
      <text x={x0 - 6} y={y0 - h - 12} fontSize="12" textAnchor="start" fill="#334155">τ (Pa)</text>
      <polyline points={pts} fill="none" stroke="#0369a1" strokeWidth="2.5"/>
      {pt(ga, ta, 'A', 8, -6)}{pt(gb, tb, 'B', -8, -8)}
    </svg>
    <figcaption style={{ fontSize: 12.5, color: '#475569', textAlign: 'center' }}>Courbe d’écoulement du produit : la viscosité en un point est la pente du segment qui le relie à l’origine.</figcaption>
  </figure>;
}

export function genRheoCourbesBTS() {
  // Fluide pseudoplastique (éventuellement à seuil) du modèle de Herschel-Bulkley
  const p = { tau0: tire([0, 0, 8, 12]), K: tire([3, 5, 8, 12]), n: tire([0.45, 0.5, 0.55, 0.6]) };
  const ga = tire([2, 4, 10]);
  const gb = tire([80, 150, 300]);
  const ta = arr3(tauHB(ga, p));
  const tb = arr3(tauHB(gb, p));
  const etaA = (ta / ga) * 1000; // mPa·s
  const etaB = (tb / gb) * 1000;
  const rapport = etaA / etaB;
  const perte = tire([12, 18, 24, 30]);
  const tr = arr3(ta * (1 - perte / 100));
  const pertVraie = ((ta - tr) / ta) * 100;
  const L = tire(LIQUIDES);
  const nu = (L.eta / 1000 / L.rho) * 1e6; // mm²/s

  const intro = <>Sur le rhéomètre, le lot de peinture donne : à <b>γ̇ = {nb(ga, 3)}{NB}s⁻¹</b>, <b>τ = {nb(ta, 3)}{NB}Pa</b> ; à <b>γ̇ = {nb(gb, 3)}{NB}s⁻¹</b>, <b>τ = {nb(tb, 3)}{NB}Pa</b>.</>;
  const q1 = { id: 'r0', type: 'num', q: <>{intro} Calculez la viscosité dynamique η du produit à γ̇ = {nb(ga, 3)}{NB}s⁻¹ (en mPa·s, 3 chiffres significatifs).</>, unite: 'mPa·s', vrai: etaA, tolRel: 0.01, csMin: 3,
    aide: 'η = frac(τ|γ̇) donne des Pa·s (τ en Pa, γ̇ en s⁻¹) ; 1 Pa·s = 1 000 mPa·s.',
    pieges: [[etaA / 1000, 'Valeur en Pa·s : la réponse est demandée en mPa·s (× 1 000).'], [ga / ta * 1000, 'Vous avez divisé γ̇ par τ : la viscosité est τ divisée par γ̇.']],
    expl: <>η = {avecIndices(`frac(${nb(ta, 3)}${NB}Pa|${nb(ga, 3)}${NB}s⁻¹)`)} = {nb(etaA / 1000, 3)}{NB}Pa·s = <b>{nb(etaA, 3)}{NB}mPa·s</b>.</> };
  const q2 = { id: 'r1', type: 'num', q: <>Même calcul à γ̇ = {nb(gb, 3)}{NB}s⁻¹, avec τ = {nb(tb, 3)}{NB}Pa : viscosité dynamique η (en mPa·s, 3 chiffres significatifs).</>, unite: 'mPa·s', vrai: etaB, tolRel: 0.01, csMin: 3,
    aide: 'η = frac(τ|γ̇), puis conversion de Pa·s en mPa·s (× 1 000).',
    pieges: [[etaB / 1000, 'Valeur en Pa·s : multipliez par 1 000 pour des mPa·s.'], [tb * 1000, 'Vous avez oublié de diviser par γ̇ : la viscosité est frac(τ|γ̇).']],
    expl: <>η = {avecIndices(`frac(${nb(tb, 3)}${NB}Pa|${nb(gb, 3)}${NB}s⁻¹)`)} = {nb(etaB / 1000, 4)}{NB}Pa·s = <b>{nb(etaB, 3)}{NB}mPa·s</b>.</> };
  const q3 = { id: 'r2', type: 'num', q: <>Les deux viscosités des questions précédentes sont η({nb(ga, 3)}{NB}s⁻¹) = {nb(etaA, 3)}{NB}mPa·s et η({nb(gb, 3)}{NB}s⁻¹) = {nb(etaB, 3)}{NB}mPa·s. Calculez le rapport {avecIndices(`frac(η(${nb(ga, 3)}${NB}s⁻¹)|η(${nb(gb, 3)}${NB}s⁻¹))`)} (sans unité, 3 chiffres significatifs). </>, unite: '(sans unité)', vrai: rapport, tolRel: 0.01, csMin: 3,
    aide: 'Divisez la viscosité au plus petit gradient par celle au plus grand gradient. Un rapport supérieur à 1 signifie que η diminue quand γ̇ augmente.',
    pieges: [[etaB / etaA, 'Vous avez inversé le rapport : il faut η au petit gradient divisée par η au grand gradient.'], [ta / tb, 'Vous avez comparé les contraintes, pas les viscosités : divisez chaque contrainte par son gradient avant de comparer.']],
    expl: <>Rapport = {avecIndices(`frac(${nb(etaA, 3)}|${nb(etaB, 3)})`)} = <b>{nb(rapport, 3)}</b>. La viscosité diminue quand γ̇ augmente : le produit est rhéofluidifiant (pseudoplastique).</> };
  const q4 = { id: 'r3', type: 'num', q: <>Après la montée de γ̇, on le redescend. À γ̇ = {nb(ga, 3)}{NB}s⁻¹, la contrainte vaut τ = {nb(ta, 3)}{NB}Pa à la montée et <b>{nb(tr, 3)}{NB}Pa</b> à la descente. Calculez la perte relative de viscosité entre la montée et la descente (en %, 3 chiffres significatifs).</>, unite: '%', vrai: pertVraie, tolRel: 0.03, csMin: 2,
    aide: 'Au même γ̇, η est proportionnelle à τ : la perte est la baisse de τ entre la montée et la descente, rapportée à la valeur à la montée, en pourcentage.',
    pieges: [[tr / ta * 100, 'C’est le rapport descente / montée. La perte est ce qui manque : 100 % moins cette valeur.'], [pertVraie / 100, 'Fraction : multipliez par 100 pour l’exprimer en %.']],
    expl: <>Perte = {avecIndices(`frac(${nb(ta, 3)} − ${nb(tr, 3)}|${nb(ta, 3)})`)} = <b>{nb(pertVraie, 3)}{NB}%</b> : la courbe retour est sous la courbe aller, le produit est thixotrope.</> };
  const q5 = { id: 'r4', type: 'num', q: <>Pour comparer avec {L.nom} : η = <b>{nb(L.eta, 3)}{NB}mPa·s</b> et masse volumique ρ = <b>{nb(L.rho, 3)}{NB}kg/m³</b>. Calculez sa viscosité cinématique ν = {avecIndices('frac(η|ρ)')} (en mm²/s, 3 chiffres significatifs).</>, unite: 'mm²/s', vrai: nu, tolRel: 0.01, csMin: 3,
    aide: 'Convertissez η en Pa·s (1 mPa·s = 10⁻³ Pa·s), divisez par ρ en kg/m³ : le résultat est en m²/s ; 1 m²/s = 10⁶ mm²/s.',
    pieges: [[nu / 1e6, 'Valeur en m²/s : multipliez par 10⁶ pour obtenir des mm²/s.'], [L.eta / L.rho, 'Vous n’avez pas converti η en Pa·s : 1 mPa·s = 10⁻³ Pa·s.']],
    expl: <>ν = {avecIndices(`frac(${nb(L.eta / 1000, 3)}${NB}Pa·s|${nb(L.rho, 3)}${NB}kg/m³)`)} = {nb(nu / 1e6, 3)}{NB}m²/s = <b>{nb(nu, 3)}{NB}mm²/s</b>.</> };
  [q1, q2, q3, q4, q5].forEach((q) => { q.pieges = q.pieges.filter(([y]) => isFinite(y) && y > 0 && Math.abs(y - q.vrai) > Math.max(0.02, 1.5 * (q.tolRel ?? 0.006)) * Math.abs(q.vrai)); });
  return {
    intro: 'Dans le laboratoire de contrôle d’un fabricant de peintures, un technicien mesure au rhéomètre la contrainte de cisaillement d’un lot à deux gradients de vitesse (points A et B du schéma), pour vérifier qu’il se comporte comme prévu au rouleau. Il compare ensuite sa viscosité à celle de liquides de référence.',
    figure: <FigureRheogramme ga={ga} ta={ta} gb={gb} tb={tb} p={p}/>,
    questions: [q1, q2, q3, q4, q5],
    retenir: ['η = frac(τ|γ̇) : τ en Pa et γ̇ en s⁻¹ donnent η en Pa·s (1 Pa·s = 1 000 mPa·s).', 'Si η diminue quand γ̇ augmente, le produit est rhéofluidifiant (pseudoplastique) ; si la courbe retour passe sous la courbe aller, il est thixotrope.', 'Viscosité cinématique : ν = frac(η|ρ), en m²/s (1 m²/s = 10⁶ mm²/s).'],
  };
}
