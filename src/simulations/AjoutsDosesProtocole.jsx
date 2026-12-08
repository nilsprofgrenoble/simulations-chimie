import * as M from "./ajoutsDosesModele";

// Schéma du protocole des ajouts dosés À VOLUME VARIABLE (d’après le document 4 du TP de N. Aronssohn) et relation de travail en couleurs.
// Une couleur par « famille » de grandeurs, la même dans le schéma, dans la relation et dans les tableaux :
//   orange = étalon (Cet, Vet) ; cyan = échantillon (C₀, Vech, m, Vfiole) ; bleu = bécher (Vtot,i) ; violet = électrode (E, ΔE, S) ; rouge = inconnue C₀.
const COUL = M.COUL;
const NB = M.NB, nb = M.nbf, nbs = M.nbs;
const halo = { paintOrder: 'stroke', stroke: '#f8fafc', strokeWidth: 4, strokeLinejoin: 'round' };

// focus : 'fiole' | 'becher' | 'electrode' | 'mesures' | null (met en valeur la partie dont parle l’étape ou la section)
// val : valeurs à afficher à côté des symboles (facultatif) : { Cet, Vech, Vtampon, Veau, Vet, E, m, Vfiole }
// viewBox 520 × 490 : textes de 15 à 17 dans le viewBox, soit ≥ 10,5 px affichés sur un téléphone de 390 px.
const Ind = ({ i, t = 11 }) => <><tspan fontSize={t} dy="4">{i}</tspan><tspan dy="-4">{' '}</tspan></>;
// une valeur peut être donnée déjà écrite (texte saisi par l’élève, « 0,70 ») ou en nombre
const ecr = (x, u) => (typeof x === 'string' ? (x.trim() ? `${x.trim()}${NB}${u}` : '') : Number.isFinite(x) ? `${nbs(x, 3).replace(/^(\d+)(\d{3})(?!\d)/, `$1${NB}$2`)}${NB}${u}` : '');
const ok = x => (typeof x === 'string' ? x.trim() !== '' : Number.isFinite(x));
// compact : version téléphone (schéma collé en bas de l'écran, réduit de moitié) : légendes secondaires retirées, légendes principales agrandies
// ions : { n, nPiege, nInvis } (ions F⁻ libres, piégés par la matrice, fluor lié non détecté) ; cleAjout : change à chaque ajout (une goutte tombe)
const IONS = [[214, 280], [240, 298], [266, 278], [292, 296], [318, 282], [226, 318], [252, 334], [278, 316], [304, 332], [218, 352], [244, 368], [270, 350], [296, 366], [320, 352], [232, 300], [258, 362], [306, 310], [214, 376], [284, 378], [256, 306]];
export function SvgProtocole({ val = {}, focus = null, compact = false, ions = null, cleAjout = 0 }) {
  const op = z => (!focus || focus === z ? 1 : 0.3);
  const fs = n => (compact ? Math.round(n * 1.22) : n), sec = !compact;
  const E = ok(val.E) ? (typeof val.E === 'string' ? val.E : nb(val.E, 1)) : '…';
  const eau = ok(val.Veau) && val.Veau !== '0' && val.Veau !== 0;
  const vol = x => ecr(x, 'mL');
  return (
    <svg viewBox="0 0 560 404" width="100%" role="img" style={{ display: 'block', maxWidth: 560, margin: '0 auto' }}
      aria-label="Protocole des ajouts dosés à volume variable : une solution étalon de concentration Cet connue est ajoutée à la micropipette, par volumes cumulés Vet, dans un bécher qui contient un volume Vech de solution échantillon (concentration C₀ à déterminer) et du tampon, soit un volume initial Vtot,i ; les électrodes reliées au millivoltmètre mesurent le potentiel E après chaque ajout.">
      <defs>
        <marker id="adpFl" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={COUL.ech}/></marker>
        <marker id="adpFlO" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={COUL.et}/></marker>
        <linearGradient id="adpBleu" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#bfdbfe"/><stop offset="1" stopColor="#93c5fd"/></linearGradient>
        <linearGradient id="adpCyan" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#a5f3fc"/><stop offset="1" stopColor="#67e8f9"/></linearGradient>
        <linearGradient id="adpOr" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fed7aa"/><stop offset="1" stopColor="#fb923c"/></linearGradient>
        <linearGradient id="adpTige" x1="0" x2="1"><stop offset="0" stopColor="#e2e8f0"/><stop offset="0.5" stopColor="#f8fafc"/><stop offset="1" stopColor="#cbd5e1"/></linearGradient>
        <filter id="adpOmbre" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.2"/></filter>
      </defs>
      <rect x="1.5" y="1.5" width="557" height="401" rx="14" fill="#f8fafc" stroke="#e2e8f0"/>

      {/* ---- solution étalon (en haut à gauche) et micropipette ---- */}
      <g opacity={op('mesures')}>
        <g filter="url(#adpOmbre)">
          <rect x="24" y="12" width="28" height="15" rx="3" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.4"/>
          <rect x="14" y="27" width="48" height="70" rx="9" fill="#fff" stroke="#64748b" strokeWidth="1.7"/>
          <rect x="17" y="42" width="42" height="52" rx="7" fill="url(#adpOr)"/>
        </g>
        <text x="72" y="34" fontSize={fs(19)} fontWeight="700" fill={COUL.txt}>{compact ? 'Étalon' : 'Solution étalon'}</text>
        <text x="72" y="58" fontSize={fs(19)} fontWeight="700" fill={COUL.et}>C<Ind i="et" t="13"/>{ok(val.Cet) ? `= ${ecr(val.Cet, 'mg/L')}` : 'connue'}</text>
        {sec && <text x="72" y="80" fontSize={fs(17)} fill={COUL.gris}>(connue)</text>}
        <path d="M40 102 C 70 150, 170 104, 224 116" fill="none" stroke={COUL.et} strokeWidth="2.2" strokeDasharray="6 5" markerEnd="url(#adpFlO)"/>
        <g filter="url(#adpOmbre)">
          <rect x="226" y="112" width="12" height="10" rx="2" fill="#fb923c" stroke={COUL.et}/>
          <rect x="221" y="122" width="22" height="46" rx="5" fill="#fff7ed" stroke={COUL.et} strokeWidth="1.7"/>
          <rect x="225" y="138" width="14" height="26" rx="3" fill="url(#adpOr)"/>
          <path d="M226 168 L238 168 L232 204 Z" fill="#fff7ed" stroke={COUL.et} strokeWidth="1.4"/>
        </g>
        <text x="212" y="152" textAnchor="end" fontSize={fs(18)} fontWeight="700" fill={COUL.et}>micropipette</text>
        {sec && <text x="212" y="174" textAnchor="end" fontSize={fs(16)} fill={COUL.et}>(ajouts cumulés)</text>}
      </g>

      {/* ---- solution échantillon (fiole jaugée, en haut à droite) ---- */}
      <g opacity={op('fiole')}>
        <g filter="url(#adpOmbre)">
          <rect x="512" y="8" width="18" height="50" rx="3" fill="#fff" stroke="#64748b" strokeWidth="1.5"/>
          <circle cx="521" cy="86" r="30" fill="#fff" stroke="#64748b" strokeWidth="1.7"/>
          <rect x="513.5" y="28" width="15" height="40" fill="url(#adpCyan)"/>
          <circle cx="521" cy="86" r="28" fill="url(#adpCyan)"/>
          <line x1="508" y1="28" x2="534" y2="28" stroke="#334155" strokeWidth="1.6"/>
        </g>
        <text x="484" y="30" textAnchor="end" fontSize={fs(19)} fontWeight="700" fill={COUL.txt}>{compact ? 'Échantillon' : 'Solution échantillon'}</text>
        <text x="484" y="54" textAnchor="end" fontSize={fs(19)} fontWeight="700" fill={COUL.inc}>C<Ind i="0" t="13"/>à déterminer</text>
        <text x="484" y="76" textAnchor="end" fontSize={fs(17)} fill={COUL.ech}>m{ok(val.m) ? ` = ${ecr(val.m, 'g')}` : ''} de pâte</text>
        <text x="484" y="98" textAnchor="end" fontSize={fs(17)} fill={COUL.ech}>dans V<Ind i="fiole" t="12"/>{ok(val.Vfiole) ? `= ${vol(val.Vfiole)}` : ''}</text>
        <path d="M530 118 C 548 196, 470 206, 404 214" fill="none" stroke={COUL.ech} strokeWidth="2.4" strokeDasharray="7 5" markerEnd="url(#adpFl)"/>
        <text x="490" y="152" textAnchor="end" fontSize={fs(18)} fontWeight="700" fill={COUL.ech} style={halo}>on prélève</text>
        <text x="490" y="176" textAnchor="end" fontSize={fs(18)} fontWeight="700" fill={COUL.ech} style={halo}>V<Ind i="ech" t="13"/>{ok(val.Vech) ? `= ${vol(val.Vech)}` : ''}</text>
      </g>

      {/* ---- le bécher ---- */}
      <g opacity={op('becher')}>
        <path d="M200 262 L200 380 Q200 388 208 388 L388 388 Q396 388 396 380 L396 262 Z" fill="url(#adpBleu)" opacity="0.92"/>
        <rect x="200" y="248" width="196" height="14" fill="url(#adpOr)"/>
        <path d="M194 218 L200 224 L200 380 Q200 388 208 388 L388 388 Q396 388 396 380 L396 224 L402 218" fill="none" stroke="#475569" strokeWidth="2.6" strokeLinejoin="round"/>
        <rect x="262" y="376" width="34" height="7" rx="3.5" fill="#f8fafc" stroke="#64748b"/>
        <path d="M192 249 L186 249 L186 261 L192 261" fill="none" stroke={COUL.et} strokeWidth="2.2"/>
        <text x="180" y="261" textAnchor="end" fontSize={fs(19)} fontWeight="700" fill={COUL.et}>V<Ind i="et" t="13"/>{ok(val.Vet) ? `= ${vol(val.Vet)}` : ''}</text>
        <path d="M192 264 L186 264 L186 386 L192 386" fill="none" stroke={COUL.vt} strokeWidth="2.2"/>
        <text x="180" y="302" textAnchor="end" fontSize={fs(19)} fontWeight="700" fill={COUL.vt}>V<Ind i="tot,i" t="13"/>{ok(val.Vt) ? `= ${vol(val.Vt)}` : ''}</text>
        <text x="180" y="326" textAnchor="end" fontSize={fs(17)} fill={COUL.gris}>= V<Ind i="ech" t="12"/>+ V<Ind i="tampon" t="12"/>{eau ? <>+ V<Ind i="eau" t="12"/></> : null}</text>
        {sec && ok(val.Vtampon) && <text x="180" y="350" textAnchor="end" fontSize={fs(17)} fill={COUL.gris}>V<Ind i="tampon" t="12"/>= {vol(val.Vtampon)}</text>}
        {sec && eau && <text x="180" y="374" textAnchor="end" fontSize={fs(17)} fill={COUL.gris}>V<Ind i="eau" t="12"/>= {vol(val.Veau)}</text>}
        {sec && <text x="210" y="243" fontSize={fs(16)} fill={COUL.et} style={halo}>étalon ajouté</text>}
        {sec && !ions && <text x="210" y="310" fontSize={fs(18)} fill="#1e3a8a">échantillon</text>}
        {sec && !ions && <text x="210" y="332" fontSize={fs(18)} fill="#1e3a8a">+ tampon</text>}
      </g>

      {ions && <g aria-hidden="true">
        {IONS.slice(0, ions.n).map(([x, y], i) => <circle key={`f${i}`} cx={x} cy={y} r="6" fill="#1d4ed8" stroke="#fff" strokeWidth="1.4"/>)}
        {IONS.slice(ions.n, ions.n + (ions.nPiege || 0)).map(([x, y], i) => <g key={`p${i}`}><circle cx={x} cy={y} r="9.5" fill="#fed7aa" stroke="#ea580c" strokeWidth="2"/><circle cx={x} cy={y} r="4.5" fill="#1d4ed8" stroke="#fff" strokeWidth="1"/></g>)}
        {IONS.slice(ions.n + (ions.nPiege || 0), ions.n + (ions.nPiege || 0) + (ions.nInvis || 0)).map(([x, y], i) => <g key={`i${i}`}><rect x={x - 10} y={y - 7} width="20" height="14" rx="5" fill="#bbf7d0" stroke="#15803d" strokeWidth="2"/><circle cx={x} cy={y} r="3.5" fill="#86efac"/></g>)}
      </g>}
      {cleAjout > 0 && <circle key={cleAjout} className="adp-goutte" cx="232" cy="215" r="5" fill="#fb923c"/>}
      <style>{`.adp-goutte { animation: adpGoutte .7s ease-in forwards; } @keyframes adpGoutte { 0% { transform: translateY(0); opacity: 1; } 90% { opacity: 1; } 100% { transform: translateY(36px); opacity: 0; } } @media (prefers-reduced-motion: reduce) { .adp-goutte { animation: none; opacity: 0; } }`}</style>
      {/* ---- électrodes et millivoltmètre ---- */}
      <g opacity={op('electrode')}>
        <path d="M341 198 C 341 176, 400 180, 424 248" fill="none" stroke="#dc2626" strokeWidth="2.2"/>
        <path d="M366 204 C 366 190, 404 200, 424 270" fill="none" stroke="#475569" strokeWidth="2.2"/>
        <rect x="334" y="198" width="15" height="172" rx="5" fill="url(#adpTige)" stroke="#64748b" strokeWidth="1.3"/>
        <rect x="336" y="362" width="11" height="8" rx="2" fill="#334155"/>
        <rect x="360" y="204" width="13" height="162" rx="5" fill="url(#adpTige)" stroke="#64748b" strokeWidth="1.3"/>
        <g filter="url(#adpOmbre)">
          <rect x="424" y="232" width="122" height="62" rx="10" fill="#1e293b"/>
          <rect x="433" y="241" width="104" height="29" rx="6" fill="#d9f99d"/>
          <text x="485" y="263" textAnchor="middle" fontSize={fs(19)} fontWeight="700" fill="#14532d" fontFamily="ui-monospace, monospace">{E}</text>
          <text x="485" y="288" textAnchor="middle" fontSize={fs(15)} fontWeight="700" fill="#e2e8f0">E (mV)</text>
        </g>
        {sec && <text x="485" y="318" textAnchor="middle" fontSize={fs(16)} fill={COUL.gris}>électrode F⁻</text>}
        {sec && <text x="485" y="338" textAnchor="middle" fontSize={fs(16)} fill={COUL.gris}>+ référence</text>}
        <text x="485" y="366" textAnchor="middle" fontSize={fs(18)} fontWeight="700" fill={COUL.el}>ΔE = E − E<Ind i="0" t="13"/></text>
        <text x="485" y="390" textAnchor="middle" fontSize={fs(18)} fontWeight="700" fill={COUL.el}>pente S</text>
      </g>
    </svg>);
}

// ---------- relation de travail en HTML (fractions et couleurs), avec les accolades x, y, a, b quand l’étape les introduit ----------
const S_ = ({ c, b, i }) => <span style={{ color: c, fontWeight: 700, whiteSpace: 'nowrap' }}>{b}{i && <sub style={{ fontSize: '0.68em' }}>{i}</sub>}</span>;
const Vt = () => <S_ c={COUL.vt} b="V" i="tot,i"/>, Ve = () => <S_ c={COUL.et} b="V" i="et"/>, Ce = () => <S_ c={COUL.et} b="C" i="et"/>;
const Vh = () => <S_ c={COUL.ech} b="V" i="ech"/>, C0 = () => <S_ c={COUL.inc} b="C" i="0"/>, DEl = () => <S_ c={COUL.el} b="ΔE"/>, Sl = () => <S_ c={COUL.el} b="S"/>;
const Frac = ({ h, b, petit }) => (
  <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', margin: '0 3px', fontSize: petit ? '0.72em' : '1em', lineHeight: 1.15 }}>
    <span style={{ padding: '0 2px' }}>{h}</span><span style={{ alignSelf: 'stretch', borderTop: '1.6px solid #0f172a' }}/><span style={{ padding: '0 2px' }}>{b}</span>
  </span>);
const Groupe = ({ lab, montre, c = '#0f172a', children }) => (
  <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch', verticalAlign: 'top' }}>
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: '2.8em' }}>{children}</span>
    <span style={{ height: 8, margin: '0 4px', border: `2px solid ${montre ? c : 'transparent'}`, borderTop: 'none', borderRadius: '0 0 6px 6px' }}/>
    <span style={{ textAlign: 'center', fontWeight: 800, fontSize: '0.9em', color: c, visibility: montre ? 'visible' : 'hidden' }}>{lab}</span>
  </span>);

export function Relation({ x = false, y = false, a = false, b = false, legende = true }) {
  const op = (t) => <span style={{ alignSelf: 'flex-start', minHeight: '2.8em', display: 'inline-flex', alignItems: 'center', margin: '0 4px', fontWeight: 700 }}>{t}</span>;
  return (
    <div style={{ border: '1.5px solid #cbd5e1', borderRadius: 12, background: '#fff', padding: '10px 8px 6px' }}>
      <div style={{ fontSize: 13.5, fontWeight: 700, color: COUL.gris, marginBottom: 2 }}>La relation vérifiée (ajouts dosés à volume variable)</div>
      <div role="math" aria-label="(Vtot,i + Vet) fois 10 puissance (ΔE sur S) égale Vtot,i plus (1 sur C0) fois (Cet fois Vet fois Vtot,i sur Vech)"
        style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-start', fontSize: 'clamp(13.5px, 3.8vw, 19px)', color: '#0f172a', rowGap: 4 }}>
        <Groupe lab="y" montre={y} c="#0f172a"><span>(<Vt/> + <Ve/>) · 10<sup style={{ fontSize: '0.85em', verticalAlign: '0.9em' }}><Frac petit h={<DEl/>} b={<Sl/>}/></sup></span></Groupe>
        {op('=')}
        <Groupe lab="b" montre={b} c={COUL.vt}><Vt/></Groupe>
        {op('+')}
        <Groupe lab="a" montre={a} c={COUL.inc}><Frac h="1" b={<C0/>}/></Groupe>
        {op('×')}
        <Groupe lab="x" montre={x} c="#0f172a"><Frac h={<><Ce/>·<Ve/>·<Vt/></>} b={<Vh/>}/></Groupe>
      </div>
      {legende && <div style={{ fontSize: 13, color: COUL.gris, lineHeight: 1.5, marginTop: 6 }}>
        <S_ c={COUL.el} b="ΔE"/> = E − E<sub>0</sub> : écart entre le potentiel après l’ajout et le potentiel de l’échantillon seul (V<sub>et</sub> = 0), en mV ; <S_ c={COUL.el} b="S"/> : pente de l’électrode (mV par décade, négative). Volumes en mL, concentrations en mg/L.
      </div>}
    </div>);
}
