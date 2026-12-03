/* eslint-disable react-refresh/only-export-components */
import { KIT, styleBoite } from "../commun";
import * as M from "./nombreOxydationModele";

// ====================================================
//  Schémas de la simulation 378 (nombre d'oxydation) : échelle des n.o d'un élément, bilan des n.o d'une espèce,
//  transfert d'électrons entre deux demi-équations, cartes « À retenir ».
// ====================================================
export const C = { ink: '#0f172a', gris: '#475569', orange: '#c2410c', bleu: '#1d4ed8', vert: '#15803d', rouge: '#b91c1c', grille: '#e2e8f0', violet: '#6d28d9' };
export const COUL_EL = { H: '#94a3b8', O: '#dc2626', N: '#2563eb', S: '#ca8a04', Cl: '#16a34a', Br: '#b45309', I: '#7c3aed', C: '#334155', Fe: '#9a3412', V: '#0891b2', Cr: '#047857', P: '#ea580c' };
export const NOM_EL = { N: 'l’azote', S: 'le soufre', Cl: 'le chlore', Br: 'le brome', I: 'l’iode', C: 'le carbone', Fe: 'le fer', V: 'le vanadium', Cr: 'le chrome', P: 'le phosphore', O: 'l’oxygène', H: 'l’hydrogène' };
export const deEl = el => { const n = NOM_EL[el] || el; return n.startsWith('le ') ? `du ${n.slice(3)}` : `de ${n}`; };
const halo = { stroke: '#fff', strokeWidth: 4, paintOrder: 'stroke', strokeLinejoin: 'round' };
export const PAR_ELEMENT = { N: ['NH3', 'NH4', 'N2', 'N2O', 'NO', 'NO2m', 'NO2', 'NO3'], S: ['H2S', 'S', 'S2O3', 'SO2', 'SO3', 'SO4'], Cl: ['HCl', 'Clm', 'Cl2', 'ClO', 'ClO2m', 'ClO4'],
  I: ['Im', 'I2', 'IO3'], C: ['CH4', 'CO', 'CO2'], Fe: ['Fe', 'Fe2', 'Fe3', 'Fe2O3'] };

// ---------- échelle verticale des n.o d'un élément ----------
// especes : ids à placer ; marque : id mis en valeur ; cacher : ids non placés (réponse d'une étape)
export function EchelleNO({ el, especes, marque = null, cacher = [], onChoisir = null, aria, maxWidth = 360 }) {
  const vals = especes.filter(id => !cacher.includes(id)).map(id => ({ id, v: M.no(M.ESPECES[id], el) }));
  const tous = especes.map(id => M.no(M.ESPECES[id], el));
  const mini = Math.min(...tous), haut = Math.max(...tous, 0), bas = mini > 1 ? mini - 1 : Math.min(mini, 0), pas = 30, y0 = 72, H = y0 + (haut - bas) * pas + 56;
  const Y = v => y0 + (haut - v) * pas;
  const parNiveau = {}; vals.forEach(o => { (parNiveau[o.v] = parNiveau[o.v] || []).push(o.id); });
  return (
    <svg viewBox={`0 0 360 ${H}`} role="img" aria-label={aria} style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto' }}>
      <text x="180" y="22" textAnchor="middle" fontSize="17" fontWeight="700" fill={C.ink}>n.o {deEl(el)}</text>
      <line x1="96" x2="96" y1={Y(haut) - 14} y2={Y(bas) + 14} stroke={C.ink} strokeWidth="2.4"/>
      <path d={`M90,${Y(haut) - 10} L96,${Y(haut) - 22} L102,${Y(haut) - 10} Z`} fill={C.ink}/>
      <text x="350" y={Y(haut) - 22} textAnchor="end" fontSize="14" fill={C.orange} fontWeight="700">plus oxydé ↑</text>
      <text x="350" y={Y(bas) + 36} textAnchor="end" fontSize="14" fill={C.bleu} fontWeight="700">plus réduit ↓</text>
      {Array.from({ length: haut - bas + 1 }, (_, i) => haut - i).map(v => (
        <g key={v}>
          <line x1="90" x2="102" y1={Y(v)} y2={Y(v)} stroke={C.ink} strokeWidth="1.6"/>
          <text x="82" y={Y(v) + 5} textAnchor="end" fontSize="15" fill={v === 0 ? C.ink : C.gris} fontWeight={v === 0 ? 700 : 400}>{M.ROMAIN(v)}</text>
          {(parNiveau[v] || []).map((id, j) => {
            const m = id === marque, x = 116 + j * 92;
            return (<g key={id} onClick={onChoisir ? () => onChoisir(id) : undefined} style={onChoisir ? { cursor: 'pointer' } : undefined} role={onChoisir ? 'button' : undefined} aria-label={onChoisir ? `${M.ESPECES[id].nom}, ${M.ESPECES[id].f}` : undefined}>
              <rect x={x} y={Y(v) - 13} width="84" height="26" rx="8" fill={m ? '#fff7ed' : '#fff'} stroke={m ? C.orange : '#cbd5e1'} strokeWidth={m ? 2.4 : 1.4}/>
              <text x={x + 42} y={Y(v) + 6} textAnchor="middle" fontSize="16" fontWeight="700" fill={COUL_EL[el] || C.ink}>{M.ESPECES[id].f}</text>
            </g>);
          })}
        </g>))}
    </svg>);
}

// ---------- bilan des n.o d'une espèce ----------
// etape : 0 formule seule, 1 jetons des éléments connus, 2 somme écrite, 3 résultat (si revele)
export function BilanNO({ id, etape = 3, revele = true, aria, maxWidth = 380 }) {
  const sp = M.ESPECES[id], x = sp.x, lignes = M.bilanNo(sp, x), q = sp.q;
  const n = lignes.length, dx = n === 1 ? 0 : Math.min(120, 260 / (n - 1)), x0 = 190 - (dx * (n - 1)) / 2;
  const terme = l => (l.el === x ? `${l.n > 1 ? `${l.n} × ` : ''}n.o(${x})` : `${l.n > 1 ? `${l.n} × ` : ''}(${M.ROMAIN(l.no)})`);
  const somme = lignes.length === 1 ? `n.o(${x}) = ${sp.el[x] > 1 ? '0 (corps simple)' : `charge = ${q > 0 ? '+' : q < 0 ? '−' : ''}${Math.abs(q)}`}` : `${lignes.map(terme).join(' + ')} = ${q === 0 ? '0' : `${q > 0 ? '+' : '−'}${Math.abs(q)}`}`;
  return (
    <svg viewBox="0 0 380 236" role="img" aria-label={aria} style={{ width: '100%', maxWidth, display: 'block', margin: '0 auto' }}>
      <style>{`@media (prefers-reduced-motion: no-preference) { .nox-jeton { animation: nox-pop 0.45s ease-out both; transform-box: fill-box; transform-origin: center; } @keyframes nox-pop { from { opacity: 0; transform: scale(0.4); } to { opacity: 1; transform: scale(1); } } }`}</style>
      <text x="190" y="36" textAnchor="middle" fontSize="30" fontWeight="700" fill={C.ink}>{sp.f}</text>
      <text x="190" y="58" textAnchor="middle" fontSize="14" fill={C.gris}>{sp.nom} · charge {q === 0 ? '0' : `${q > 0 ? '+' : '−'}${Math.abs(q)}`}</text>
      {lignes.map((l, i) => {
        const cx = x0 + i * dx, inconnu = l.el === x, vis = etape >= 1 || inconnu;
        return vis && (<g key={l.el} className="nox-jeton" style={{ animationDelay: `${i * 0.25}s` }}>
          <circle cx={cx} cy="118" r="27" fill={COUL_EL[l.el] || C.ink} opacity="0.92"/>
          <circle cx={cx - 8} cy="109" r="7" fill="#fff" opacity="0.35"/>
          <text x={cx} y="126" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff">{l.el}</text>
          <text x={cx} y="166" textAnchor="middle" fontSize="15" fill={C.gris}>× {l.n}</text>
          <rect x={cx - 30} y="72" width="60" height="22" rx="11" fill={inconnu ? (revele && etape >= 3 ? '#fff7ed' : '#fde68a') : '#eff6ff'} stroke={inconnu ? C.orange : '#93c5fd'}/>
          <text x={cx} y="88" textAnchor="middle" fontSize="15" fontWeight="700" fill={inconnu ? C.orange : C.bleu}>{inconnu ? (revele && etape >= 3 ? M.ROMAIN(l.no) : '?') : M.ROMAIN(l.no)}</text>
        </g>);
      })}
      {etape >= 2 && <text x="190" y="200" textAnchor="middle" fontSize={somme.length > 34 ? 15 : 17} fill={C.ink} style={halo}>{somme}</text>}
      {etape >= 3 && revele && <text x="190" y="226" textAnchor="middle" fontSize="17" fontWeight="700" fill={C.orange}>n.o({x}) = {M.ROMAIN(M.no(sp, x))}{Number.isInteger(M.no(sp, x)) ? '' : ' (valeur moyenne)'}</text>}
    </svg>);
}

// ---------- transfert d'électrons entre deux demi-équations (HTML + bande animée) ----------
export function Transfert({ r, k1, k2, montrerEq = true, montrerNe = true, aria }) {
  const d1 = M.DEMI[r.d1], d2 = M.DEMI[r.d2], capt = k1 * d1.e, ced = k2 * d2.e, egal = capt === ced;
  const eq = egal ? M.combiner(r, k1, k2) : null;
  const carte = (titre, coul, texte, k, ne, verbe) => (
    <div style={{ ...styleBoite, borderLeft: `5px solid ${coul}`, padding: '8px 10px' }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: coul }}>{titre}</div>
      <div style={{ fontSize: 16, color: C.ink, margin: '4px 0', lineHeight: 1.45 }}><strong>× {k}</strong>&nbsp;&nbsp;<span>{texte.replace(/(\d) (?=[A-Za-z])/g, '$1\u00a0')}</span></div>
      {montrerNe && <div style={{ fontSize: 14, color: KIT.txt2 }}>{verbe} : <strong style={{ color: coul }}>{ne} e⁻</strong></div>}
    </div>);
  return (
    <div role="img" aria-label={aria} style={{ display: 'grid', gap: 6 }}>
      <style>{`@media (prefers-reduced-motion: no-preference) { .nox-e { animation: nox-monte 1.6s linear infinite backwards; } @keyframes nox-monte { from { transform: translateY(34px); opacity: 0; } 20% { opacity: 1; } 80% { opacity: 1; } to { transform: translateY(0); opacity: 0; } } }`}</style>
      {carte(`Réduction de l’oxydant ${M.ESPECES[d1.ox].f}`, C.bleu, M.ecrireDemi(r.d1, 'red').replace('⇄', '→'), k1, capt, 'électrons captés')}
      <svg viewBox="0 0 360 44" aria-hidden="true" style={{ width: '100%', maxWidth: 420, display: 'block', margin: '0 auto' }}>
        <path d="M180,40 L180,8" stroke={egal ? C.vert : '#cbd5e1'} strokeWidth="3"/><path d="M172,14 L180,2 L188,14 Z" fill={egal ? C.vert : '#cbd5e1'}/>
        {egal && [0, 1, 2].map(i => <circle key={i} className="nox-e" cx="180" cy="8" r="6" fill="#facc15" stroke="#a16207" style={{ animationDelay: `${i * 0.53}s` }}/>)}
        <text x="200" y="28" fontSize="14" fontWeight="700" fill={egal ? C.vert : C.rouge}>{egal ? `${ced} e⁻ transférés` : `${ced} cédés ≠ ${capt} captés`}</text>
      </svg>
      {carte(`Oxydation du réducteur ${M.ESPECES[d2.red].f}`, C.orange, M.ecrireDemi(r.d2, 'ox'), k2, ced, 'électrons cédés')}
      {montrerEq && eq && <div style={{ ...styleBoite, background: '#f0fdf4', borderColor: '#86efac', fontSize: 16, fontWeight: 700, color: C.ink, lineHeight: 1.5 }}>{M.ecrireEq(eq).replace(/(\d) (?=[A-Za-z])/g, '$1\u00a0')}</div>}
    </div>);
}

// ---------- cartes « À retenir » ----------
export function SvgReglesCarte() {
  const L = [['corps simple (H₂, Fe, Cl₂…)', 'n.o = 0'], ['ion monoatomique (Fe³⁺, Br⁻…)', 'n.o = charge'], ['H dans un composé', '+I'], ['O dans un composé', '−II (−I si peroxyde)']];
  return (
    <svg viewBox="0 0 300 230" role="img" aria-label="Règles du nombre d’oxydation : corps simple 0, ion monoatomique égal à sa charge, H à plus un, O à moins deux, somme des n.o égale à la charge de l’espèce." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      {L.map(([a, b], i) => (<g key={i}>
        <rect x="4" y={6 + i * 38} width="292" height="32" rx="8" fill="#eff6ff" stroke="#bfdbfe"/>
        <text x="12" y={27 + i * 38} fontSize="13.5" fill={C.ink}>{a}</text>
        <text x="290" y={27 + i * 38} textAnchor="end" fontSize="14" fontWeight="700" fill={C.bleu}>{b}</text>
      </g>))}
      <rect x="4" y="162" width="292" height="62" rx="10" fill="#fff7ed" stroke="#fdba74"/>
      <text x="150" y="186" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={C.orange}>Σ n.o des atomes = charge de l’espèce</text>
      <text x="150" y="210" textAnchor="middle" fontSize="13.5" fill={C.gris}>l’atome le plus électronégatif : n.o négatif</text>
    </svg>);
}
export function SvgCoupleCarte() {
  return (
    <svg viewBox="0 0 300 206" role="img" aria-label="Dans un couple, l’oxydant contient l’élément au n.o le plus élevé ; la réduction fait baisser le n.o (gain d’électrons), l’oxydation le fait monter (perte d’électrons) ; le nombre d’électrons échangés est égal à la variation du n.o multipliée par le nombre d’atomes." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <line x1="22" x2="22" y1="26" y2="160" stroke={C.ink} strokeWidth="2.4"/><path d="M16,34 L22,20 L28,34 Z" fill={C.ink}/>
      <text x="32" y="22" fontSize="13.5" fill={C.gris}>n.o</text>
      <rect x="36" y="36" width="104" height="30" rx="8" fill="#eff6ff" stroke="#93c5fd"/><text x="88" y="57" textAnchor="middle" fontSize="15" fontWeight="700" fill={C.bleu}>Oxydant</text>
      <rect x="36" y="130" width="104" height="30" rx="8" fill="#fff7ed" stroke="#fdba74"/><text x="88" y="151" textAnchor="middle" fontSize="15" fontWeight="700" fill={C.orange}>Réducteur</text>
      <path d="M158,58 L158,132" stroke={C.bleu} strokeWidth="2.6"/><path d="M152,124 L158,138 L164,124 Z" fill={C.bleu}/>
      <path d="M182,138 L182,64" stroke={C.orange} strokeWidth="2.6"/><path d="M176,72 L182,58 L188,72 Z" fill={C.orange}/>
      <text x="196" y="52" fontSize="13.5" fontWeight="700" fill={C.bleu}>réduction ↓</text>
      <text x="196" y="68" fontSize="12.5" fill={C.gris}>gain d’e⁻</text>
      <text x="196" y="83" fontSize="12.5" fill={C.gris}>n.o baisse</text>
      <text x="196" y="118" fontSize="13.5" fontWeight="700" fill={C.orange}>oxydation ↑</text>
      <text x="196" y="134" fontSize="12.5" fill={C.gris}>perte d’e⁻</text>
      <text x="196" y="149" fontSize="12.5" fill={C.gris}>n.o monte</text>
      <text x="150" y="192" textAnchor="middle" fontSize="14" fontWeight="700" fill={C.ink}>n(e⁻) = variation du n.o × nombre d’atomes</text>
    </svg>);
}
export function SvgEgaliserCarte() {
  return (
    <svg viewBox="0 0 300 196" role="img" aria-label="Pour écrire l’équation d’oxydoréduction, on multiplie chaque demi-équation pour que les électrons cédés par le réducteur soient égaux aux électrons captés par l’oxydant, puis on additionne et on simplifie." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      <rect x="6" y="8" width="288" height="44" rx="10" fill="#eff6ff" stroke="#93c5fd"/>
      <text x="16" y="36" fontSize="14.5" fill={C.ink}><tspan fontWeight="700" fill={C.bleu}>× a</tspan>  Ox₁ + n₁ e⁻ → Red₁</text>
      <rect x="6" y="96" width="288" height="44" rx="10" fill="#fff7ed" stroke="#fdba74"/>
      <text x="16" y="124" fontSize="14.5" fill={C.ink}><tspan fontWeight="700" fill={C.orange}>× b</tspan>  Red₂ → Ox₂ + n₂ e⁻</text>
      <path d="M150,94 L150,56" stroke={C.vert} strokeWidth="3"/><path d="M143,64 L150,52 L157,64 Z" fill={C.vert}/>
      <text x="164" y="80" fontSize="14" fontWeight="700" fill={C.vert}>a n₁ = b n₂</text>
      <text x="150" y="168" textAnchor="middle" fontSize="14" fontWeight="700" fill={C.ink}>électrons cédés = électrons captés</text>
      <text x="150" y="188" textAnchor="middle" fontSize="13.5" fill={C.gris}>puis additionner et simplifier H⁺, H₂O</text>
    </svg>);
}
export function SvgUsuelsCarte() {
  const col = (x, titre, coul, l) => (<g>
    <text x={x + 68} y="22" textAnchor="middle" fontSize="15" fontWeight="700" fill={coul}>{titre}</text>
    {l.map(([f, n], i) => (<g key={f}><rect x={x} y={32 + i * 34} width="136" height="28" rx="8" fill="#fff" stroke="#cbd5e1"/>
      <text x={x + 10} y={51 + i * 34} fontSize="15" fontWeight="700" fill={C.ink}>{f}</text><text x={x + 128} y={51 + i * 34} textAnchor="end" fontSize="12.5" fill={C.gris}>{n}</text></g>))}
  </g>);
  return (
    <svg viewBox="0 0 300 180" role="img" aria-label="Oxydants usuels : dioxygène, dichlore, diiode, eau oxygénée. Réducteurs usuels : dihydrogène, ion fer deux, ion iodure ; l’eau oxygénée peut aussi être réductrice." style={{ width: '100%', maxWidth: 320, display: 'block', margin: '0 auto' }}>
      {col(4, 'Oxydants usuels', C.bleu, [['O₂', 'gaz'], ['Cl₂', 'gaz'], ['I₂', 'aqueux'], ['H₂O₂', 'aqueux']])}
      {col(160, 'Réducteurs usuels', C.orange, [['H₂', 'gaz'], ['Fe²⁺', 'aqueux'], ['H₂O₂', 'aqueux'], ['I⁻', 'aqueux']])}
    </svg>);
}

// ---------- équation avec le n.o de l'élément qui change, sous chaque espèce ----------
export function EquationNO({ especes, aria }) {
  return (
    <div role="img" aria-label={aria} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'center', gap: '4px 8px', fontSize: 20, color: C.ink, padding: '10px 4px' }}>
      {especes.map((x, i) => typeof x === 'string'
        ? <span key={i} style={{ fontWeight: 700, padding: '0 2px' }}>{x}</span>
        : <span key={i} style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ fontWeight: 700 }}>{x.c ? `${x.c} ` : ''}{M.ESPECES[x.id].f}</span>
          {x.el && <span style={{ fontSize: 14, fontWeight: 700, color: COUL_EL[x.el], background: '#f8fafc', borderRadius: 6, padding: '0 6px', marginTop: 2 }}>{x.el} : {M.ROMAIN(M.no(M.ESPECES[x.id], x.el))}</span>}
        </span>)}
    </div>);
}
