import { useState, useId } from "react";
import { fmt, sci, lireNombre, useEtatPersistant, KIT, stylePetitBouton, styleBoite, Curseur, ORANGE_GUIDE, Cadre } from "../commun";
import { Formule } from "./Avancement";

// ====================================================
// ÉLÉMENTS COMMUNS AUX DEUX TITRAGES (direct et en retour) :
// la burette et son zoom, la couleur de la solution, l'encadré de contexte, l'outil « titrage pour toute réaction ».
// ====================================================

export const V_BURETTE = 25;   // mL

// Concentration de diiode en dessous de laquelle l'œil ne voit plus de couleur (l'empois d'amidon ou le thiodène sont bien plus sensibles)
export const seuilVisible = indicateur => (indicateur ? 1e-7 : 6.6e-6);

// Couleur de la solution de diiode : rouge-brun → orangé → jaune → jaune pâle → incolore ;
// avec un indicateur (empois d'amidon, thiodène) : bleu très sombre tant qu'il reste du diiode.
// cRef : concentration de diiode au début du titrage (sert à étaler le dégradé).
export function couleurSolution(cI2, indicateur, cRef) {
  const mix = (a, b, t) => a.map((x, k) => Math.round(x + (b[k] - x) * t));
  const rgb = c => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
  if (indicateur) {
    if (cI2 < seuilVisible(true)) return rgb([248, 250, 252]);
    return rgb(mix([186, 198, 255], [30, 27, 75], Math.sqrt(Math.min(1, cI2 / 2e-5))));
  }
  if (cI2 < seuilVisible(false)) return rgb([248, 250, 252]);
  const fonce = cRef > 0.01;                                   // solution concentrée (Lugol) : dégradé jusqu'au rouge-brun
  const pal = fonce ? [[248, 250, 252], [254, 249, 195], [253, 224, 71], [245, 158, 11], [194, 65, 12], [124, 45, 18]]
    : [[248, 250, 252], [254, 249, 195], [253, 224, 71], [245, 158, 11], [194, 65, 12]];
  const a = Math.min(1, Math.max(0, Math.log10(cI2 / seuilVisible(false)) / Math.log10(Math.max(cRef, 1e-5) / seuilVisible(false))));
  const x = a * (pal.length - 1), k = Math.min(pal.length - 2, Math.floor(x));
  return rgb(mix(pal[k], pal[k + 1], x - k));
}

// Encadré placé sous le schéma : l'équation (ou les équations) support du titrage, et, hors parcours guidé, le contenu de l'erlenmeyer et de la burette
export function ContexteBanc({ erlen, burette, equations }) {
  return (
    <div style={{ ...styleBoite, background: 'white', marginTop: 8, fontSize: 14, color: KIT.txt, lineHeight: 1.55 }}>
      {erlen && <div><strong>Dans l'erlenmeyer :</strong> {erlen}</div>}
      {burette && <div><strong>Dans la burette :</strong> {burette}</div>}
      {equations.map(([nom, eq], k) => (
        <div key={k} style={{ marginTop: erlen || k ? 6 : 0 }}>
          <strong>{nom} :</strong>
          <div style={{ fontFamily: 'Georgia, serif', fontSize: 17, textAlign: 'center', whiteSpace: 'nowrap', overflowX: 'auto', padding: '2px 0' }}>{eq}</div>
        </div>
      ))}
    </div>
  );
}

// Le montage (standard « scène de dosage » du site) : potence, burette graduée avec zoom de lecture, goutte qui tombe, erlenmeyer sur fond blanc et agitateur,
// repères 1-2-3, sonde (pH-mètre, conductimètre) et encadré de teinte.
// etiquetteBurette : texte ou contenu (titrant) ; etiquetteErlen : contenu de l'erlenmeyer (facultatif) ; reperes : repères 1-2-3 à légender ; legendeCouleur : encadré « teinte de la solution »
export function SchemaBurette({ V2, ouvert, coul, indicateur, hl = () => false, etiquetteBurette = 'S₂O₃²⁻', etiquetteErlen = null, reperes = true, legendeCouleur = true, sonde = null }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const yB0 = 46, yB1 = 226, yNiv = yB0 + V2 / V_BURETTE * (yB1 - yB0);
  const ySurf = 372 - (V2 / V_BURETTE) * 10, yBout = 292;
  const FLACON = 'M 250 298 L 250 332 Q 250 342 244 350 L 202 394 Q 196 400 205 400 L 335 400 Q 344 400 338 394 L 296 350 Q 290 342 290 332 L 290 298';
  const COUL_B = '#bfdbfe';
  const lcd = sonde || null;
  return (
    <svg viewBox="0 0 640 440" role="img" aria-label="Montage du titrage : burette, erlenmeyer, agitateur magnétique"
      style={{ width: '100%', height: 'auto', display: 'block', background: '#f1f5f9', borderRadius: 10, border: `1px solid ${KIT.bord}` }}>
      <defs>
        <clipPath id={`${id}f`}><path d={`${FLACON} Z`}/></clipPath>
        <linearGradient id={`${id}v`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.5"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
      </defs>
      {/* potence */}
      <rect x="120" y="420" width="512" height="12" rx="3" fill="#94a3b8"/><rect x="620" y="24" width="10" height="398" fill="#94a3b8"/>
      <rect x="262" y="131" width="360" height="8" fill="#94a3b8"/><rect x="254" y="124" width="36" height="22" rx="5" fill="#64748b"/>
      {/* burette */}
      <rect x="258" y="30" width="24" height={yB1 - 30} fill="#fff" stroke={KIT.txt} strokeWidth="2"/>
      <rect x="260" y={yNiv} width="20" height={yB1 - yNiv} fill={COUL_B}/>
      <rect x="263" y={yNiv} width="4" height={yB1 - yNiv} fill="#fff" opacity="0.5"/>
      <path d={`M 260 ${yNiv} Q 270 ${yNiv + 4} 280 ${yNiv}`} fill="none" stroke="#1e3a8a" strokeWidth="1.6"/>
      {Array.from({ length: 26 }, (_, k) => k).map(v => {
        const y = yB0 + v / V_BURETTE * (yB1 - yB0);
        return <g key={v}><line x1="282" y1={y} x2={v % 5 === 0 ? 296 : 289} y2={y} stroke={KIT.txt} strokeWidth="1"/>
          {v % 5 === 0 && <text x="300" y={y + 7} fontSize="20" fill={KIT.txt}>{v}</text>}</g>;
      })}
      <path d={`M 258 ${yB1} L 266 ${yB1 + 20} L 274 ${yB1 + 20} L 282 ${yB1} Z`} fill={V2 < V_BURETTE ? COUL_B : '#fff'} stroke={KIT.txt} strokeWidth="2"/>
      <rect x="262" y={yB1 + 20} width="16" height="10" rx="2" fill="#cbd5e1" stroke={KIT.txt}/>
      <rect x="278" y={yB1 + 22} width="28" height="6" rx="3" fill={ouvert ? '#15803d' : '#b91c1c'} transform={ouvert ? `rotate(-90 278 ${yB1 + 25})` : undefined}/>
      <path d={`M 266 ${yB1 + 30} L 266 ${yBout - 12} L 270 ${yBout} L 274 ${yBout - 12} L 274 ${yB1 + 30} Z`} fill={V2 < V_BURETTE ? COUL_B : '#fff'} stroke={KIT.txt} strokeWidth="1.8"/>
      <rect x="262" y="38" width="3" height={yB1 - 44} fill={`url(#${id}v)`} opacity="0.6"/>
      {/* étiquette de la burette */}
      {typeof etiquetteBurette === 'string'
        ? <g><text x="346" y="40" fontSize="20" fontWeight="700" fill={KIT.txt2}>Burette</text>{etiquetteBurette === '?' ? <text x="346" y="84" fontSize="40" fontWeight="800" fill={ORANGE_GUIDE}>?</text> : <text x="346" y="68" fontSize="19.5" fill={KIT.txt}>{etiquetteBurette}</text>}</g>
        : <foreignObject x="346" y="22" width="270" height="110"><div style={{ fontSize: 20, color: KIT.txt, lineHeight: 1.3 }}>{etiquetteBurette}</div></foreignObject>}
      {/* zoom de lecture */}
      {(() => {
        const z0 = 70, zy = 56, zh = 150, zw = 62, mlParPx = 2 / zh, Yz = v => zy + zh / 2 + (v - V2) / mlParPx;
        return <g>
          <rect x={z0} y={zy} width={zw} height={zh} fill="#fff" stroke={KIT.txt} strokeWidth="1.5"/>
          <rect x={z0 + 1} y={Math.max(zy, Math.min(zy + zh, Yz(V2)))} width={zw - 2} height={Math.max(0, zy + zh - Math.max(zy, Yz(V2)))} fill={COUL_B}/>
          {Array.from({ length: 41 }, (_, k) => Math.round(V2 * 10) / 10 - 2 + k * 0.1).map(v => {
            const y = Yz(v); if (y < zy || y > zy + zh || v < -0.001 || v > V_BURETTE + 0.001) return null;
            const r10 = Math.round(v * 10);
            return <g key={r10}><line x1={z0 + zw - (r10 % 10 === 0 ? 20 : r10 % 5 === 0 ? 14 : 8)} y1={y} x2={z0 + zw} y2={y} stroke={r10 % 5 === 0 ? '#1e3a8a' : '#93c5fd'} strokeWidth="1.4"/>
              {r10 % 10 === 0 && <text x={z0 - 4} y={y + 7} fontSize="20" fill={KIT.txt} textAnchor="end">{r10 / 10}</text>}</g>;
          })}
          <path d={`M ${z0} ${Yz(V2) - 2} Q ${z0 + zw / 2} ${Yz(V2) + 7} ${z0 + zw} ${Yz(V2) - 2}`} fill="none" stroke="#1e3a8a" strokeWidth="2"/>
          <line x1={z0 - 8} y1={zy + zh / 2} x2={z0 + zw + 8} y2={zy + zh / 2} stroke="#dc2626" strokeWidth="1.5" strokeDasharray="4 3"/>
          <text x={z0 + zw / 2} y={zy - 22} fontSize="20" fill={KIT.txt2} textAnchor="middle">zoom (mL)</text>
          <line x1={z0 + zw} y1={zy + zh / 2} x2="258" y2={yNiv} stroke="#94a3b8" strokeDasharray="3 3"/>
        </g>;
      })()}
      {/* fond blanc, agitateur, erlenmeyer */}
      <rect x="176" y="290" width="188" height="110" rx="10" fill="#fff" stroke="#cbd5e1"/>
      <rect x="186" y="400" width="168" height="20" rx="4" fill="#e2e8f0" stroke={KIT.txt} strokeWidth="1.5"/>
      <circle cx="208" cy="410" r="5" fill="none" stroke={KIT.txt}/><circle cx="332" cy="410" r="4" fill="#22c55e"/>
      <g clipPath={`url(#${id}f)`}>
        <rect x="190" y={ySurf} width="160" height={402 - ySurf} fill={coul}/>
        <rect x="257" y="388" width="26" height="6" rx="3" fill="#fff" stroke="#64748b">
          <animate attributeName="width" values="26;6;26" dur="0.5s" repeatCount="indefinite"/><animate attributeName="x" values="257;267;257" dur="0.5s" repeatCount="indefinite"/></rect>
      </g>
      <line x1="230" y1={ySurf} x2="310" y2={ySurf} stroke="#fff" strokeOpacity="0.55" clipPath={`url(#${id}f)`}/>
      <path d={FLACON} fill="none" stroke={KIT.txt} strokeWidth="2.5" strokeLinejoin="round"/>
      <rect x="246" y="294" width="48" height="7" rx="2" fill="none" stroke={KIT.txt} strokeWidth="2"/>
      <path d="M 254 304 L 254 330" stroke="#fff" strokeWidth="3.5" opacity="0.7"/>
      {/* gouttes */}
      {ouvert && [0, 1, 2].map(k => <circle key={k} cx="270" cy={yBout + 4} r="3.4" fill="#60a5fa"><animate attributeName="cy" from={yBout + 3} to={ySurf - 2} dur="0.5s" begin={`${k * 0.17}s`} repeatCount="indefinite"/></circle>)}
      {ouvert && <ellipse cx="270" cy={ySurf} rx="6" ry="2" fill="none" stroke="#1d4ed8" strokeWidth="1.5" opacity="0.7"><animate attributeName="rx" values="4;24" dur="0.5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0" dur="0.5s" repeatCount="indefinite"/></ellipse>}
      {/* contenu de l'erlenmeyer */}
      {etiquetteErlen
        ? <foreignObject x="372" y="284" width="238" height="130"><div style={{ fontSize: 18.5, color: KIT.txt, lineHeight: 1.3 }}>{etiquetteErlen}</div></foreignObject>
        : <text x="372" y="298" fontSize="20" fontWeight="700" fill={KIT.txt2}>Erlenmeyer</text>}
      {/* sonde (pH-mètre, conductimètre) : électrode dans la solution, câble et afficheur */}
      {lcd && <g>
        <path d="M 288 304 Q 322 302 334 262 L 346 236" fill="none" stroke={KIT.txt2} strokeWidth="2.5" strokeLinecap="round"/>
        <rect x="279" y="300" width="8" height="66" rx="3" fill="#e2e8f0" stroke={KIT.txt} strokeWidth="1.5"/><ellipse cx="283" cy="369" rx="6" ry="7" fill="#fde68a" stroke={KIT.txt} strokeWidth="1.5"/>
        <rect x="346" y="150" width="264" height="108" rx="10" fill="#0f172a"/>
        <text x="478" y="178" fontSize="20" textAnchor="middle" fill="#94a3b8">{lcd.nom || 'pH-mètre'}</text>
        <text x="478" y="231" fontSize="40" fontWeight="700" textAnchor="middle" fill="#86efac" fontFamily="ui-monospace, monospace">{lcd.valeur}</text>
      </g>}
      {/* teinte de la solution */}
      {legendeCouleur && !lcd && <g>
        <rect x="346" y="150" width="264" height="108" rx="10" fill="#fff" stroke={KIT.bord}/>
        <text x="360" y="174" fontSize="20" fontWeight="700" fill={KIT.txt}>teinte de la solution</text>
        <rect x="360" y="190" width="64" height="44" rx="8" fill={coul} stroke={KIT.txt}/>
        <text x="438" y="218" fontSize="20" fill={KIT.txt2}>{indicateur || 'sans indicateur'}</text>
        <text x="360" y="251" fontSize="17" fill={KIT.txt2}>fond blanc : on voit mieux</text>
      </g>}
      {/* repères à légender (parcours guidé) */}
      {reperes && [[180, 150, '1', 256, 150], [150, 350, '2', 238, 350], [150, 410, '3', 184, 410]].map(([x, y, n, xe, ye]) => (
        <g key={n}><line x1={x + 15} y1={y} x2={xe} y2={ye} stroke={KIT.txt2} strokeDasharray="4 3"/>
          <circle cx={x} cy={y} r="15" fill="#fff" stroke={ORANGE_GUIDE} strokeWidth="2"/><text x={x} y={y + 7} fontSize="21" fontWeight="800" fill={KIT.txt} textAnchor="middle">{n}</text></g>
      ))}
      <Cadre actif={hl('burette')} x={204} y={20} w={110} h={282}/>
      <Cadre actif={hl('erlen')} x={176} y={288} w={190} h={114}/>
      <Cadre actif={hl('agitateur')} x={180} y={398} w={180} h={26}/>
    </svg>
  );
}

// ════════════════ TITRAGE DIRECT POUR TOUTE RÉACTION ════════════════
const COUL_ESP = ['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c'];
export function OutilTitrageGeneral() {
  const [titre, setTitre] = useEtatPersistant('titrage-outil-titre', { f: 'Fe2+(aq)', a: 5, mode: 'cV', c: 0.05, V: 20, n: 1e-3, m: 0.1, M: 55.8 });
  const [titrant, setTitrant] = useEtatPersistant('titrage-outil-titrant', { f: 'MnO4-(aq)', b: 1, c: 0.02 });
  const [produits, setProduits] = useEtatPersistant('titrage-outil-produits', [{ f: 'Fe3+(aq)', a: 5 }, { f: 'Mn2+(aq)', a: 1 }]);
  const [VB, setVB] = useState(0);
  const nA0 = titre.mode === 'cV' ? titre.c * titre.V / 1000 : titre.mode === 'n' ? titre.n : titre.m / titre.M;
  const Veq = nA0 * titrant.b / titre.a / Math.max(titrant.c, 1e-6) * 1000;       // mL
  const VBmax = Math.max(1, Math.ceil(Veq * 2));
  const quant = v => {
    const x = Math.min(titrant.c * v / 1000 / titrant.b, nA0 / titre.a);           // l'avancement suit le titrant tant qu'il reste du titré
    return { A: nA0 - titre.a * x, B: titrant.c * v / 1000 - titrant.b * x, P: produits.map(p => p.a * x) };
  };
  const q = quant(VB);
  const especes = [{ f: titre.f, n: q.A, c: COUL_ESP[0] }, { f: titrant.f, n: q.B, c: COUL_ESP[1] },
    ...produits.map((p, k) => ({ f: p.f, n: q.P[k], c: COUL_ESP[2 + k] }))];
  const nMax = Math.max(1e-12, nA0, ...produits.map(p => p.a * nA0 / titre.a), quant(VBmax).B);
  const inp = { fontSize: 14, padding: '4px 6px', border: `1.5px solid ${KIT.bord}`, borderRadius: 6 };
  const num = (val, set, label, w = 80) => <input value={val} aria-label={label} onChange={e => { const x = lireNombre(e.target.value); if (isFinite(x) && x >= 0) set(x); }} style={{ ...inp, width: w }}/>;
  const coef = a => (a === 1 ? '' : `${a} `);
  const V25 = Math.min(VB, V_BURETTE);
  const etiqBur = <><div><strong>Burette :</strong> <Formule texte={titrant.f}/></div><div>c = {sci(titrant.c, 3)} mol/L</div></>;
  const etiqErl = <>
    <div><strong>Erlenmeyer :</strong> <Formule texte={titre.f}/></div>
    <div>{titre.mode === 'cV' ? <>c = {sci(titre.c, 3)} mol/L ; V = {fmt(titre.V, 1)} mL</> : titre.mode === 'n' ? <>n = {sci(titre.n, 3)} mol</> : <>m = {fmt(titre.m, 3)} g ; M = {fmt(titre.M, 1)} g/mol</>}</div>
  </>;
  // graphique n = f(V)
  const W = 520, H = 240, g = 56, d = 14, h = 14, b = 40;
  const X = v => g + v / VBmax * (W - g - d), Y = n => H - b - Math.max(0, n) / nMax * (H - b - h);
  const pts = k => Array.from({ length: 121 }, (_, i) => { const v = i * VBmax / 120, qq = quant(v); const n = k === 0 ? qq.A : k === 1 ? qq.B : qq.P[k - 2]; return `${X(v).toFixed(1)},${Y(n).toFixed(1)}`; }).join(' ');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={styleBoite}>
        <div style={{ fontSize: 22, fontFamily: 'Georgia, serif', color: KIT.txt, textAlign: 'center', padding: '6px 0', overflowX: 'auto' }}>
          <span style={{ color: COUL_ESP[0] }}><b>{coef(titre.a)}</b><Formule texte={titre.f}/></span> + <span style={{ color: COUL_ESP[1] }}><b>{coef(titrant.b)}</b><Formule texte={titrant.f}/></span> → {produits.map((p, k) => <span key={k} style={{ color: COUL_ESP[2 + k] }}>{k > 0 && <span style={{ color: KIT.txt }}> + </span>}<b>{coef(p.a)}</b><Formule texte={p.f}/></span>)}
        </div>
        <div data-legende-equation style={{ fontSize: 13.5, color: KIT.txt, textAlign: 'center', margin: '2px 0 4px' }}>Les <b>nombres en gras</b> sont les coefficients stœchiométriques ; chaque espèce garde sa couleur dans les graphiques ci-dessous.</div>
        <div style={{ fontSize: 12.5, color: KIT.txt2, textAlign: 'center' }}>Formules au clavier : MnO4- → MnO₄⁻, Fe2+ → Fe²⁺, S2O32- → S₂O₃²⁻. Les ions spectateurs (Na⁺, K⁺, SO₄²⁻…) peuvent être omis. Ici, seuls comptent les coefficients des deux espèces du titrage : l’équation complète (avec H⁺ et H₂O) n’est pas équilibrée par l’outil.</div>
      </div>
      <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
        <div style={styleBoite}>
          <div style={{ fontWeight: 700, fontSize: 15, color: COUL_ESP[0], marginBottom: 2 }}>Espèce titrée (dans l'erlenmeyer)</div>
          <div style={{ fontSize: 12.5, color: KIT.txt2, marginBottom: 3 }}>Coefficient stœchiométrique · formule</div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6 }}>
            <input type="number" min={1} max={20} value={titre.a} aria-label="Coefficient de l'espèce titrée" onChange={e => setTitre(t => ({ ...t, a: Math.max(1, parseInt(e.target.value, 10) || 1) }))} style={{ ...inp, width: 54 }}/>
            <input value={titre.f} aria-label="Formule de l'espèce titrée" onChange={e => setTitre(t => ({ ...t, f: e.target.value }))} style={{ ...inp, flex: 1 }}/>
          </div>
          <div style={{ fontSize: 12.5, color: KIT.txt2, marginBottom: 3 }}>Ce que vous connaissez de l’espèce titrée :</div>
          <div style={{ display: 'flex', gap: 4, marginBottom: 6, flexWrap: 'wrap' }}>
            {[['cV', 'c et V'], ['n', 'n'], ['mM', 'm et M']].map(([k, t]) => <button key={k} onClick={() => setTitre(x => ({ ...x, mode: k }))} style={stylePetitBouton(titre.mode === k, '#e63946')}>{t}</button>)}
          </div>
          {titre.mode === 'cV' && <div style={{ fontSize: 13.5, color: KIT.txt2 }}>c = {num(titre.c, v => setTitre(t => ({ ...t, c: v })), 'Concentration du titré')} mol/L ; V = {num(titre.V, v => setTitre(t => ({ ...t, V: v })), 'Volume du titré', 60)} mL</div>}
          {titre.mode === 'n' && <div style={{ fontSize: 13.5, color: KIT.txt2 }}>n = {num(titre.n, v => setTitre(t => ({ ...t, n: v })), 'Quantité du titré', 100)} mol</div>}
          {titre.mode === 'mM' && <div style={{ fontSize: 13.5, color: KIT.txt2 }}>m = {num(titre.m, v => setTitre(t => ({ ...t, m: v })), 'Masse du titré', 70)} g ; M = {num(titre.M, v => setTitre(t => ({ ...t, M: v })), 'Masse molaire du titré', 70)} g/mol</div>}
        </div>
        <div style={styleBoite}>
          <div style={{ fontWeight: 700, fontSize: 15, color: COUL_ESP[1], marginBottom: 2 }}>Solution titrante (dans la burette)</div>
          <div style={{ fontSize: 12.5, color: KIT.txt2, marginBottom: 3 }}>Coefficient stœchiométrique · formule</div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6 }}>
            <input type="number" min={1} max={20} value={titrant.b} aria-label="Coefficient du titrant" onChange={e => setTitrant(t => ({ ...t, b: Math.max(1, parseInt(e.target.value, 10) || 1) }))} style={{ ...inp, width: 54 }}/>
            <input value={titrant.f} aria-label="Formule du titrant" onChange={e => setTitrant(t => ({ ...t, f: e.target.value }))} style={{ ...inp, flex: 1 }}/>
          </div>
          <div style={{ fontSize: 13.5, color: KIT.txt2 }}>c = {num(titrant.c, v => setTitrant(t => ({ ...t, c: v })), 'Concentration du titrant')} mol/L</div>
          <div style={{ fontWeight: 700, fontSize: 14, color: KIT.txt, margin: '10px 0 4px', display: 'flex', justifyContent: 'space-between' }}>
            <span>Produits ({produits.length}) <span style={{ fontWeight: 400, fontSize: 12.5, color: KIT.txt2 }}>· coefficient · formule</span></span>
            <span style={{ display: 'flex', gap: 4 }}>
              <button onClick={() => produits.length > 1 && setProduits(l => l.slice(0, -1))} style={stylePetitBouton(false)} aria-label="Retirer un produit">−</button>
              <button onClick={() => produits.length < 3 && setProduits(l => [...l, { f: '', a: 1 }])} style={stylePetitBouton(false)} aria-label="Ajouter un produit">+</button>
            </span>
          </div>
          {produits.map((p, k) => (
            <div key={k} style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
              <input type="number" min={1} max={20} value={p.a} aria-label={`Coefficient du produit ${k + 1}`} onChange={e => setProduits(l => l.map((x, j) => (j === k ? { ...x, a: Math.max(1, parseInt(e.target.value, 10) || 1) } : x)))} style={{ ...inp, width: 54 }}/>
              <input value={p.f} aria-label={`Formule du produit ${k + 1}`} onChange={e => setProduits(l => l.map((x, j) => (j === k ? { ...x, f: e.target.value } : x)))} style={{ ...inp, flex: 1 }}/>
            </div>
          ))}
        </div>
      </div>
      <div style={styleBoite}>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-start', marginBottom: 10 }}>
          <div style={{ flex: '1 1 340px', maxWidth: 560 }}>
            <SchemaBurette V2={V25} ouvert={false} coul="#dbeafe" indicateur={null} etiquetteBurette={etiqBur} etiquetteErlen={etiqErl} reperes={false} legendeCouleur={false}/>
            <div style={{ fontSize: 12.5, color: KIT.txt2, marginTop: 4 }}>Le schéma suit vos réglages : contenu de la burette, de l’erlenmeyer et volume versé. La couleur de la solution n’est pas modélisée pour une réaction quelconque.</div>
            {(Veq > V_BURETTE || VB > V_BURETTE) && <div style={{ fontSize: 13, color: '#b91c1c', marginTop: 4 }}>La burette ne contient que {V_BURETTE} mL : au-delà, il faudrait la remplir à nouveau (ou prendre un titrant plus concentré, ou moins de titré).</div>}
          </div>
          <div style={{ flex: '1 1 260px' }}>
        <Curseur nom="Volume de titrant versé V" valeur={VB} onChange={setVB} min={0} max={VBmax} pas={VBmax / 200} unite="mL" decimales={2} couleur="#e63946"/>
        <div style={{ fontSize: 14, color: KIT.txt, marginBottom: 8 }}>
          Volume équivalent : <strong>V<sub>éq</sub> = {fmt(Veq, 2)} mL</strong> ; relation à l'équivalence : n(<Formule texte={titre.f}/>)<sub>initial</sub> / {titre.a} = n(<Formule texte={titrant.f}/>)<sub>versé</sub> / {titrant.b}.
          {' '}{Math.abs(VB - Veq) <= VBmax / 400 ? 'À l’équivalence : titrant et titré ont été introduits dans les proportions stœchiométriques, aucun n’est en excès.' : VB < Veq ? 'Avant l’équivalence : le titrant est le réactif limitant.' : 'Après l’équivalence : le titré est épuisé, le titrant s’accumule.'}
        </div>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          <svg viewBox="0 0 520 220" role="img" aria-label="Quantités de matière" style={{ width: '100%', height: 'auto', background: 'white', borderRadius: 8, border: `1px solid ${KIT.bord}` }}>
            {especes.map((e, k) => {
              const w = 440 / especes.length, xb = 50 + k * w, hb = Math.max(0, e.n) / nMax * 160;
              return <g key={k}>
                <rect x={xb + w * 0.15} y={185 - hb} width={w * 0.7} height={hb} fill={e.c} opacity="0.85"/>
                <text x={xb + w / 2} y={180 - hb} fontSize="12" fill={KIT.txt} textAnchor="middle">{sci(Math.max(0, e.n), 3)}</text>
                <foreignObject x={xb} y={190} width={w} height={26}><div style={{ textAlign: 'center', fontSize: 14 }}><Formule texte={e.f}/></div></foreignObject>
              </g>;
            })}
            <line x1="45" y1="185" x2="510" y2="185" stroke={KIT.txt}/>
          </svg>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Quantités en fonction du volume versé" style={{ width: '100%', height: 'auto', background: 'white', borderRadius: 8, border: `1px solid ${KIT.bord}` }}>
            {especes.map((e, k) => <polyline key={k} points={pts(k)} fill="none" stroke={e.c} strokeWidth="2.5"/>)}
            <line x1={X(Veq)} y1={h} x2={X(Veq)} y2={H - b} stroke="#94a3b8" strokeDasharray="5 4"/>
            <text x={X(Veq)} y={h + 10} fontSize="12" fill={KIT.txt2} textAnchor="middle">V éq</text>
            <line x1={X(VB)} y1={h} x2={X(VB)} y2={H - b} stroke={ORANGE_GUIDE} strokeWidth="2"/>
            <line x1={g} y1={H - b} x2={W - d} y2={H - b} stroke={KIT.txt}/><line x1={g} y1={h} x2={g} y2={H - b} stroke={KIT.txt}/>
            <text x={g} y={H - b + 16} fontSize="12" fill={KIT.txt2} textAnchor="middle">0</text>
            <text x={W - d} y={H - b + 16} fontSize="12" fill={KIT.txt2} textAnchor="end">{fmt(VBmax, 1)} mL</text>
            <text x={(g + W - d) / 2} y={H - 6} fontSize="13" fontWeight="700" fill={KIT.txt} textAnchor="middle">volume versé V (mL)</text>
            <text x="14" y={(h + H - b) / 2} fontSize="12.5" fontWeight="700" fill={KIT.txt} textAnchor="middle" transform={`rotate(-90 14 ${(h + H - b) / 2})`}>n (mol)</text>
          </svg>
        </div>
        <div data-legende-courbes style={{ display: 'flex', gap: '4px 14px', flexWrap: 'wrap', fontSize: 13.5, color: KIT.txt, marginTop: 8 }}>
          {especes.map((e, k) => <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><span aria-hidden="true" style={{ width: 14, height: 4, borderRadius: 2, background: e.c, display: 'inline-block' }}/><Formule texte={e.f}/></span>)}
        </div>
      </div>
      <details data-hypotheses-titrage style={styleBoite}>
        <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: 15, color: KIT.txt }}>Hypothèses de travail</summary>
        <ul style={{ margin: '8px 0 0', paddingLeft: 20, fontSize: 14, color: KIT.txt, lineHeight: 1.6 }}>
          <li>La réaction du titrage est <b>unique, rapide et totale</b> : chaque ajout de titrant est consommé tout de suite, tant qu’il reste du titré.</li>
          <li>Les quantités consommées et formées sont proportionnelles aux <b>coefficients stœchiométriques</b> de l’équation que vous écrivez ; vérifiez-la (conservation des éléments et de la charge) avant de la saisir.</li>
          <li>Ici, seules les espèces du titrage sont suivies : les autres espèces de l’équation (H⁺, H₂O…) sont supposées en excès et ne sont pas tracées.</li>
          <li>On trace des <b>quantités de matière</b> : le changement de volume en cours de titrage (dilution) n’intervient pas.</li>
        </ul>
      </details>
    </div>
  );
}

