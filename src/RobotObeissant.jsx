import { useEffect, useMemo, useRef, useState } from 'react';
import { KIT, styleBouton, stylePetitBouton } from './commun';
import { CadreClasse, Barre } from './CadreClasse';
import { reduitMouvement } from './simulations/hookHorloge';
import { FAUTES, cartesDe, executer, juger, coderProgramme, decoderProgramme, bilanRobot, exemplesRobot } from './robotModele';
import { paires } from './directModele';
import { useEnvoi } from './useEnvoi';
import { BoutonEnvoi } from './BoutonEnvoi';

// ====================================================
//  LE ROBOT OBÉISSANT : écran de l'élève et écran à projeter. Ce qui se passe à chaque ordre vient de robotModele.js ;
//  ici, on ne fait que dessiner la paillasse (480 × 410) et enchaîner les gestes.
// ====================================================
const VERT = '#15803d', BLEU = '#0b4f94', TR = '#40566d', ORANGE = '#c2410c', EAU = '#cfe9fb';

// ---------- la verrerie ----------
const FIOLE = 'M361 150V258C361 274 316 286 316 326C316 350 324 360 336 360H404C416 360 424 350 424 326C424 286 379 274 379 258V150Z';
const HAUTEURS = [[0, 360], [1, 358], [10, 346], [75, 290], [100, 205], [111, 176]];           // volume (mL) → niveau ; 100 mL : le trait
const niveau = v => { for (let i = 1; i < HAUTEURS.length; i++) if (v <= HAUTEURS[i][0]) { const [a, b] = HAUTEURS[i - 1], [c, d] = HAUTEURS[i]; return b + (d - b) * (v - a) / (c - a); } return 176; };
const opacite = c => (c <= 0 ? 0 : Math.max(0.05, Math.min(0.93, 0.93 * c ** 0.42)));
const X = { becher: 214, flacon: 92, fiole: 370, balance: 85, pot: 215, repos: 270 };
const SCENE = { x: X.repos, d: 0, pipette: 0, becher: 0, vol: 0, bas: 0, haut: 0, ang: 0, sur: 0, jet: 0, jx: X.fiole, pissette: 0, coule: 0, bouchon: 0,
  coupelle: 0, cx: X.balance, cy: 312, ct: 0, tient: 0, tas: 0, affiche: 0, spatule: 0, entonnoir: 0, grains: 0, fond: 0, papier: 0 };
const nb2 = v => v.toFixed(2).replace('.', ',').replace('-', '−');

function Scene({ P, S, desc }) {
  const id = `rob-${P.cle}`, V = P.couleur, dil = P.forme === 'dilution', leve = 45 * Math.min(1, Math.abs(S.ang) / 90);
  const y = (S.ang ? niveau(S.vol) * (1 - S.sur) + 203 * S.sur : niveau(S.vol)) - leve, bas = Math.max(0, 408 - y);
  const tourne = `translate(0 ${-leve}) rotate(${S.ang} 370 275)`, pointe = 150 + S.d, yo = pointe - 112;
  const nom = (x, t) => <text x={x} y="392" textAnchor="middle" fontSize="19" fontWeight="700" fill={KIT.txt}>{t}</text>;
  return (
    <svg className="sans-zoom" viewBox="0 0 480 404" role="img" aria-label={desc} style={{ width: '100%', maxWidth: 500, display: 'block', margin: '0 auto', background: '#fff' }}>
      <defs>
        <clipPath id={`${id}-f`}><path d={FIOLE} transform={tourne}/></clipPath>
        <clipPath id={`${id}-p`}><path d={`M${S.x - 3} ${pointe - 77}v13c-7 4-7 24 0 28v26l3 10l3-10v-26c7-4 7-24 0-28v-13z`}/></clipPath>
        <linearGradient id={`${id}-g`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={V} stopOpacity={S.haut}/><stop offset=".45" stopColor={V} stopOpacity={S.haut + (S.bas - S.haut) * 0.25}/><stop offset="1" stopColor={V} stopOpacity={S.bas}/></linearGradient>
      </defs>
      <rect x="0" y="361" width="480" height="8" rx="3" fill="#b9c7d5"/><rect x="14" y="16" width="452" height="8" rx="4" fill="#8296aa"/>

      {dil ? <>
        <rect x="79" y="248" width="26" height="24" fill="#fff" stroke={TR} strokeWidth="2"/>
        <path d="M61 302h62v51q0 6-6 6H67q-6 0-6-6z" fill={V} opacity=".93"/><path d="M78 270h28c0 12 18 14 18 28v56q0 6-6 6H66q-6 0-6-6v-56c0-14 18-16 18-28z" fill="none" stroke={TR} strokeWidth="2.2"/>
        <path d="M65 308v40" stroke="#fff" strokeWidth="3" opacity=".45" strokeLinecap="round"/>{nom(92, 'solution mère')}
        <rect x="181" y={359 - 48 * S.becher} width="66" height={48 * S.becher} fill={V} opacity=".9"/>
        <path d="M174 290q6 2 6 8v56q0 6 6 6h56q6 0 6-6v-64" fill="none" stroke={TR} strokeWidth="2.5" strokeLinecap="round"/>{nom(214, 'bécher')}
      </> : <>
        <rect x="30" y="328" width="110" height="32" rx="7" fill="#475569"/><rect x="76" y="319" width="18" height="10" fill="#94a3b8"/><rect x="43" y="315" width="84" height="6" rx="3" fill="#cbd5e1" stroke={TR} strokeWidth="1.2"/>
        <rect x="46" y="333" width="78" height="22" rx="3" fill="#d9f99d"/><text x="85" y="350" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1e293b">{nb2(S.affiche)} g</text>{nom(85, 'balance')}
        <rect x="184" y="316" width="62" height="42" rx="5" fill={V}/><path d="M184 322q15-8 31-5t31-1v8h-62z" fill={V}/><path d="M182 296v58q0 6 6 6h54q6 0 6-6v-58" fill="none" stroke={TR} strokeWidth="2.4"/><rect x="178" y="290" width="74" height="9" rx="4" fill="#fff" stroke={TR} strokeWidth="2"/>{nom(215, 'sulfate de cuivre')}
      </>}

      <g clipPath={`url(#${id}-f)`}><rect x="280" y={y} width="180" height={bas} fill={EAU}/><rect x="280" y={y} width="180" height={bas} fill={`url(#${id}-g)`}/>
        {S.fond > 0 && <path d={`M${370 - 46 * Math.sqrt(S.fond)} 361Q370 ${361 - 40 * S.fond} ${370 + 46 * Math.sqrt(S.fond)} 361z`} fill={V} transform={tourne}/>}</g>
      <g transform={tourne}>
        <path d={FIOLE} fill="none" stroke={TR} strokeWidth="2.5" strokeLinejoin="round"/><path d="M356 205h28" stroke={ORANGE} strokeWidth="2.5"/>
        {S.bouchon > 0 && <path d="M362 157l-2-17h20l-2 17z" fill="#1d6fb8" stroke={KIT.txt} strokeWidth="1.5" transform={`translate(0 ${-30 * (1 - S.bouchon)})`} opacity={S.bouchon}/>}
      </g>
      {!S.ang && <><text x="391" y="211" fontSize="19" fontWeight="700" fill={KIT.txt}>trait</text>{nom(370, "fiole 100 mL")}</>}
      {S.coule > 0 && <ellipse cx={S.jx === X.fiole ? 370 : 300} cy="365" rx={(S.jx === X.fiole ? 100 : 60) * S.coule} ry={6 * S.coule} fill={S.jx === X.fiole ? V : '#7cc0ec'} opacity=".7"/>}
      {S.jet > 0 && <g opacity={S.jet}><path d={`M${S.jx} 78V${S.jx === X.fiole ? y : 360}`} stroke="#7cc0ec" strokeWidth="4"/><path d={`M${S.jx + 60} 70H${S.jx + 6}q-8 0-8 10h5q0-4 5-4h${52}z`} fill="#dbeafe" stroke={TR} strokeWidth="1.5"/></g>}

      {S.entonnoir > 0 && <path d="M344 118H396L375 146V176L365 170V146Z" fill="#f8fafc" fillOpacity=".85" stroke={TR} strokeWidth="2" strokeLinejoin="round" opacity={S.entonnoir}/>}
      {S.grains > 0 && [0, 1, 2, 3, 4, 5].map(i => <circle key={i} cx={362 + (i * 7) % 15} cy={124 + ((i * 37 + S.grains * 220) % (y - 130 > 60 ? y - 130 : 60))} r="2.6" fill={V}/>)}
      {S.pissette > 0 && <g opacity={S.pissette}><path d="M262 78L312 92l-2 6L260 86z" fill="#dbeafe" stroke={TR} strokeWidth="1.5"/><path d="M311 95Q330 98 344 112Q358 118 370 146V176" fill="none" stroke="#7cc0ec" strokeWidth="4"/></g>}
      {S.coupelle > 0 && <g opacity={S.coupelle} transform={`translate(${S.cx} ${S.cy}) rotate(${S.ct})`}>
        {S.tas > 0 && <path d={`M${-19 * Math.sqrt(S.tas)} 0Q0 ${-25 * S.tas - 2} ${19 * Math.sqrt(S.tas)} 0z`} fill={V}/>}<path d="M-26-6L-18 4H18L26-6" fill="#fff" fillOpacity=".75" stroke={TR} strokeWidth="2.2" strokeLinejoin="round"/>
        {S.papier > 0 && <rect x="-20" y="-17" width="36" height="13" rx="4" fill="#fff" stroke={TR} strokeWidth="1.5" opacity={S.papier}/>}</g>}

      {dil ? <>
        <path d={`M${S.x} 54V${yo + 8}`} stroke={TR} strokeWidth="5"/><rect x={S.x - 7} y={yo - 2} width="14" height="20" rx="5" fill="#ea8a0c" stroke={KIT.txt} strokeWidth="1"/>
        {S.pipette > 0 && <rect x={S.x - 10} y={pointe - 77 * S.pipette} width="20" height={77 * S.pipette} fill={V} opacity=".9" clipPath={`url(#${id}-p)`}/>}
        <path d={`M${S.x - 3} ${pointe - 94}v30c-7 4-7 24 0 28v26l3 10l3-10v-26c7-4 7-24 0-28v-30z`} fill="#fff" fillOpacity=".25" stroke={TR} strokeWidth="1.8"/><path d={`M${S.x - 7} ${pointe - 77}h14`} stroke={ORANGE} strokeWidth="2"/>
      </> : S.tient ? <><path d={`M${S.cx - 26 * Math.cos(S.ct * Math.PI / 180)} 54V${S.cy - 8 - 26 * Math.sin(S.ct * Math.PI / 180)}`} stroke={TR} strokeWidth="4"/><rect x={S.cx - 26 * Math.cos(S.ct * Math.PI / 180) - 5} y={S.cy - 12 - 26 * Math.sin(S.ct * Math.PI / 180)} width="10" height="14" rx="3" fill="#ea8a0c" stroke={KIT.txt} strokeWidth="1"/></>
        : <><path d={`M${S.x} 54V${pointe - 50}`} stroke={TR} strokeWidth="4"/><path d={`M${S.x - 3} ${pointe - 52}h6v34q5 4 4 14q-1 6-7 6t-7-6q-1-10 4-14z`} fill="#e2e8f0" stroke={TR} strokeWidth="1.6"/>
          {S.spatule > 0 && <path d={`M${S.x - 8} ${pointe - 2}q1-14 8-14t8 14z`} fill={V} opacity={S.spatule}/>}</>}
      <g transform={`translate(${S.tient ? S.cx - 26 * Math.cos(S.ct * Math.PI / 180) : S.x} 0)`}><rect x="-34" y="8" width="68" height="46" rx="12" fill={BLEU}/><circle cx="-13" cy="29" r="8" fill="#fff"/><circle cx="13" cy="29" r="8" fill="#fff"/><circle cx="-12" cy="31" r="3.6" fill={KIT.txt}/><circle cx="14" cy="31" r="3.6" fill={KIT.txt}/><path d="M-8 45h16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/></g>
    </svg>);
}

// ---------- les gestes : suite de [changements, durée en ms] ----------
const liquide = (P, e) => { const c = (e.vol ? e.n / e.vol : 0) * (P.forme === 'dilution' ? 1 : 6);
  return { vol: e.vol, fond: (e.solide || 0) / 2.5, bas: opacite(e.mix ? c : Math.min(1, c * 2.6)), haut: e.mix ? opacite(c) : 0 }; };
const reste = (P, e) => (P.cle === 'dissolution' ? { tas: e.coupelle / 2.5 } : {});
function gestes(P, geste, e) {
  const L = liquide(P, e), T = reste(P, e), vide = e.taree ? 0 : 1.3, sans = { affiche: vide - 1.3 }, prise = (lieu, plonge) => [[{ x: X[lieu], d: 0 }, 420], [{ d: plonge }, 380], [{ pipette: 1 }, 420], [{ d: 0 }, 380]];
  const versFiole = [[{ tient: 1 }, 0], [{ cy: 300, ...sans }, 60], [{ cy: 150 }, 340], [{ cx: 331, cy: 98, entonnoir: 1 }, 520]], retour = [[{ ct: 0, grains: 0, pissette: 0 }, 260], [{ cx: X.balance, cy: 150, entonnoir: 0 }, 520], [{ cy: 312 }, 340], [{ affiche: vide + (e.coupelle || 0) }, 0], [{ tient: 0, x: X.balance, d: 0 }, 0], [{ x: X.repos }, 300]];
  switch (geste) {
    case 'becher': return [[{ becher: 1 }, 700]];
    case 'rinceBecher': return [...prise('becher', 192), [{ pipette: 0 }, 350]];
    case 'rinceFlacon': return [...prise('flacon', 165), [{ pipette: 0 }, 350]];
    case 'preleveBecher': return prise('becher', 192);
    case 'preleveFlacon': return prise('flacon', 165);
    case 'vide': return [[{ x: X.fiole, d: 0 }, 420], [{ d: 42 }, 280], [{ pipette: 0, ...L }, 620], [{ d: 0 }, 280]];
    case 'videACote': return [[{ x: X.fiole, d: 0 }, 420], [{ d: -14 }, 200], [{ pipette: 0 }, 500], [{ d: 0 }, 200]];
    case 'rinceFiole': return [[L, 500]];
    case 'eau': return [[{ x: X.repos, d: 0, jx: X.fiole }, 280], [{ jet: 1 }, 140], [L, 850], [{ jet: 0 }, 140]];
    case 'eauACote': return [[{ x: X.repos, d: 0, jx: 300 }, 280], [{ jet: 1, ...T }, 140], [{ coule: 1 }, 700], [{ jet: 0 }, 140]];
    case 'remue': return [[{ x: X.repos, d: 0 }, 200], ...[8, -8, 8, -8, 6].map(a => [{ ang: a }, 140]), [{ ang: 0 }, 120], [L, 450]];
    case 'bouchon': return [[{ bouchon: 1 }, 450]];
    case 'retourne': return [[{ x: X.repos, d: 0 }, 220], [{ ang: 180, sur: e.vol ? 1 : 0 }, 560], [L, 220], [{ ang: 0, sur: 0 }, 560], [{ ang: 180, sur: e.vol ? 1 : 0 }, 560], [{ ang: 0, sur: 0 }, 560]];
    case 'renverse': return [[{ x: X.repos, d: 0, jx: X.fiole }, 220], [{ ang: 180, ...L, coule: 1 }, 850], [{ ang: 0 }, 500]];
    case 'tare': return [[{ coupelle: 1, affiche: 1.3 }, 450], [{}, 300], [{ affiche: 0 }, 0]];
    case 'pese': return [[{ coupelle: 1, affiche: e.taree ? 0 : 1.3 }, 300], [{ x: X.pot, d: 0 }, 380], [{ d: 172 }, 380], [{ spatule: 1 }, 100], [{ d: 0 }, 380], [{ x: X.balance }, 420], [{ d: 146 }, 340], [{ spatule: 0, affiche: 2.5, ...T }, 700], [{ d: 0 }, 300], [{ x: X.repos }, 300]];
    case 'verse': return [[{ x: X.balance, d: 0, coupelle: 1 }, 320], ...versFiole, [{ ct: 48 }, 320], [{ grains: 1, ...T, ...L }, 750], ...retour];
    case 'rince': return [[{ x: X.balance, d: 0, coupelle: 1 }, 320], ...versFiole, [{ ct: 48, pissette: 1 }, 320], [{ ...T, ...L }, 850], ...retour];
    case 'essuie': return [[{ coupelle: 1, papier: 1 }, 300], [{ ...T, affiche: vide }, 500], [{ papier: 0 }, 300]];
    default: return [[L, 350]];
  }
}

const ATTENTE = 'J’attends tes ordres.';
function useRobot(P) {
  const [S, setS] = useState(SCENE), [info, setInfo] = useState({ rang: -1, dit: ATTENTE, enCours: false, bilan: null });
  const jeton = useRef(0);
  useEffect(() => () => { jeton.current++; }, []);
  const remise = () => { jeton.current++; setS(SCENE); setInfo({ rang: -1, dit: ATTENTE, enCours: false, bilan: null }); };
  const lancer = async prog => {
    const j = ++jeton.current, calme = reduitMouvement();
    let s = { ...SCENE };
    const vers = (cible, ms) => new Promise(ok => {
      const a = s, duree = calme ? 0 : ms; let t0 = null;
      const pas = t => {
        if (jeton.current !== j) { ok(); return; }
        t0 ??= t; const u = duree ? Math.min(1, (t - t0) / duree) : 1, e = u * u * (3 - 2 * u);
        s = { ...a, ...Object.fromEntries(Object.entries(cible).map(([k, v]) => [k, a[k] + (v - a[k]) * e])) }; setS(s);
        if (u < 1) requestAnimationFrame(pas); else ok();
      };
      requestAnimationFrame(pas);
    });
    setS(s); setInfo({ rang: -1, dit: 'C’est parti.', enCours: true, bilan: null });
    for (const [i, e] of executer(P, prog).entries()) {
      setInfo(o => ({ ...o, rang: i, dit: e.dit }));
      for (const [cible, ms] of gestes(P, e.geste, e.etat)) { await vers(cible, ms); if (jeton.current !== j) return null; }
      await new Promise(r => setTimeout(r, calme ? 900 : 600));
      if (jeton.current !== j) return null;
    }
    const bilan = juger(P, prog);
    setInfo({ rang: -1, dit: bilan.ok ? 'C’est prêt, et c’est bien fait.' : 'J’ai fait tout ce qui était écrit.', enCours: false, bilan });
    return bilan;
  };
  return { S, info, lancer, remise };
}

const Bulle = ({ children }) => <p role="status" data-robot-dit style={{ margin: '6px 0 0', minHeight: 48, padding: '10px 14px', borderRadius: 14, background: '#10243a', color: '#fff', fontWeight: 700, fontSize: 16, lineHeight: 1.4, boxSizing: 'border-box' }}>{children}</p>;
const ligne = actif => ({ display: 'grid', gridTemplateColumns: '24px minmax(0, 1fr) auto', gap: 6, alignItems: 'center', background: actif ? BLEU : '#e6f0fb', color: actif ? '#fff' : KIT.txt, borderRadius: 12, padding: '4px 4px 4px 10px', minHeight: 44, boxSizing: 'border-box', fontWeight: 700, fontSize: 15, lineHeight: 1.25 });
const listeNue = { listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 6 };
const Programme = ({ P, prog, rang = -1 }) => <ol style={listeNue}>{prog.map((c, i) => <li key={c} style={ligne(i === rang)}><span>{i + 1}</span><span>{P.cartes[c]}</span></li>)}</ol>;

function Editeur({ P, prog, setProg, rang, bloque }) {
  const petit = { ...stylePetitBouton(false), width: 44, minHeight: 44, padding: 0, fontSize: 18 };
  const titre = { fontWeight: 800, fontSize: 15.5, margin: '12px 0 6px' }, reserve = cartesDe(P).filter(c => !prog.includes(c));
  return <>
    <div style={titre}>Ton programme</div>
    {prog.length ? <ol data-programme style={listeNue}>{prog.map((c, i) => <li key={c} style={ligne(i === rang)}><span>{i + 1}</span><span>{P.cartes[c]}</span>
      <span style={{ display: 'flex', gap: 4 }}>{!bloque && <><button type="button" aria-label={`Monter : ${P.cartes[c]}`} disabled={!i} onClick={() => setProg(prog.map((x, k) => (k === i - 1 ? c : k === i ? prog[i - 1] : x)))} style={{ ...petit, opacity: i ? 1 : 0.35 }}>↑</button>
        <button type="button" aria-label={`Enlever : ${P.cartes[c]}`} onClick={() => setProg(prog.filter(x => x !== c))} style={petit}>×</button></>}</span></li>)}</ol>
      : <p style={{ margin: 0, color: KIT.txt2, fontSize: 15 }}>Vide pour l’instant : touche les ordres ci-dessous, dans l’ordre où le robot doit les faire.</p>}
    {!bloque && reserve.length > 0 && <><div style={titre}>Ordres à ajouter</div>
      <div data-reserve style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>{reserve.map(c => <button key={c} type="button" data-ordre={c} onClick={() => setProg([...prog, c])} style={{ ...styleBouton(false), minHeight: 48, fontSize: 14.5, lineHeight: 1.25, textAlign: 'left', justifyContent: 'flex-start', whiteSpace: 'normal', padding: '8px 10px' }}>{P.cartes[c]}</button>)}</div></>}
  </>;
}

function Verdict({ P, bilan }) {
  const pave = (fond, bord) => ({ padding: '8px 12px', borderRadius: 10, borderLeft: `4px solid ${bord}`, background: fond });
  return <ul data-verdict={bilan.ok ? 'ok' : 'faux'} style={{ ...listeNue, marginTop: 10, fontSize: 15.5, lineHeight: 1.45 }}>
    {bilan.ok ? <li style={pave('#f0fdf4', VERT)}><b>Réussi : </b>{P.reussite}</li> : bilan.fautes.map(f => <li key={f} style={pave('#fff7ed', ORANGE)}>{FAUTES[f][1]}</li>)}
    {bilan.conseil && <li style={pave('#eff6ff', BLEU)}>Un bon geste en plus : verser l’eau jusqu’aux trois quarts et agiter avant de compléter. Le mélange se fait bien mieux.</li>}
  </ul>;
}
const Exagere = ({ P }) => <p style={{ fontSize: 13.5, color: KIT.txt2, margin: '10px 0 0', lineHeight: 1.45 }}>{P.forme === 'dilution' ? 'Dans ce dessin, l’effet d’une pipette ou d’une fiole mal rincée est grossi pour bien se voir.' : 'Dans ce dessin, la masse de la coupelle (1,30 g) et le solide qui y reste collé sont des valeurs choisies pour bien se voir.'}</p>;

// ---------- élève ----------
const Grand = ({ onClick, plein, actif = true, children }) => <button type="button" onClick={onClick} disabled={!actif} style={{ ...styleBouton(plein, actif ? VERT : '#64748b'), minHeight: 50, fontSize: 16, flex: '1 1 180px' }}>{children}</button>;
export function EleveRobot({ a, revele: reveleDirect, envoye, envoyer }) {
  const { P } = a, essai = !envoyer, revele = !essai && reveleDirect;
  const [prog, setProg] = useState(a.debut), [rates, setRates] = useState(0), [solution, setSolution] = useState(false);
  const { S, info, lancer, remise } = useRobot(P), scene = useRef(null);
  const env = useEnvoi(envoyer, prog.length ? prog.join('>') : null, envoye), mien = revele ? (env.parti ? env.parti.split('>') : []) : prog;
  const changer = p => { if (essai) remise(); setProg(p); };
  const jouer = async p => {
    if (info.enCours) { remise(); return; }
    scene.current?.scrollIntoView({ block: 'nearest', behavior: reduitMouvement() ? 'auto' : 'smooth' });
    const b = await lancer(p); if (b && !b.ok) setRates(n => n + 1);
  };
  return <div data-sim-direct="robot">
    <p style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.45, margin: '10px 0 4px' }}>{P.enonce}</p>
    <p style={{ fontSize: 15, lineHeight: 1.45, margin: '0 0 4px' }}>{a.debut.length ? 'Un élève a commencé le programme, mais il y a des erreurs. ' : ''}Le robot fait exactement ce qui est écrit, rien de plus. {P.depart}</p>
    <div ref={scene} style={{ scrollMargin: '8px 0' }}><Scene P={P} S={S} desc={`Paillasse avec un robot, ${P.forme === 'dilution' ? 'un flacon de solution mère, un bécher' : 'une balance, un pot de sulfate de cuivre'} et une fiole jaugée. ${info.dit}`}/>
      <Bulle>{info.dit}</Bulle></div>
    {(essai || revele) && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
      {(essai || mien.length > 0) && <Grand onClick={() => jouer(mien)} plein actif={info.enCours || mien.length > 0}>{info.enCours ? 'Arrêter' : revele ? 'Regarder mon programme' : 'Lancer le robot'}</Grand>}
      {(revele || solution) && !info.enCours && <Grand onClick={() => jouer(P.bon)} plein={revele && !mien.length}>Regarder un programme juste</Grand>}
    </div>}
    {info.bilan && <Verdict P={P} bilan={info.bilan}/>}
    {revele ? <>
      {mien.length > 0 && !info.bilan && !info.enCours && <Verdict P={P} bilan={juger(P, mien)}/>}
      <div style={{ fontWeight: 800, fontSize: 15.5, margin: '12px 0 6px' }}>Un programme juste</div><Programme P={P} prog={P.bon}/>
    </> : <>
      {essai && rates >= 2 && !solution && !info.enCours && <button type="button" onClick={() => setSolution(true)} style={{ ...stylePetitBouton(false), minHeight: 44, marginTop: 8 }}>Je suis bloqué : voir un programme juste</button>}
      <Editeur P={P} prog={prog} setProg={changer} rang={info.rang} bloque={info.enCours}/>
      {!essai && <BoutonEnvoi env={env} pret={prog.length > 0} vide="Écris ton programme" point={() => coderProgramme(P, prog)}/>}
    </>}
    {(essai || revele) && <Exagere P={P}/>}
  </div>;
}

// ---------- professeur ----------
export function ClasseRobot({ a, ...p }) {
  const { P } = a, fictifs = useMemo(() => exemplesRobot(a).map(x => coderProgramme(P, x)), [a, P]);
  const { S, info, lancer, remise } = useRobot(P), [vu, setVu] = useState(null);
  const jouer = prog => { if (info.enCours) { remise(); return; } setVu(prog); lancer(prog); };
  return <CadreClasse {...p} titre={P.enonce} nomVoir="Montrer les programmes de la classe" fictifs={fictifs}
    visuel={({ zone }) => { const prog = vu || (zone ? P.bon : null); return <div style={{ minWidth: 0 }}>
      <div className="robot-large"><style>{'.robot-large svg { max-width: 100% !important; max-height: calc(100vh - 300px); min-height: 260px; }'}</style><Scene P={P} S={S} desc={`Le robot exécute un programme. ${info.dit}`}/></div>
      <Bulle>{info.dit === ATTENTE ? 'J’attends vos ordres.' : info.dit}</Bulle>
      {info.bilan && zone && <Verdict P={P} bilan={info.bilan}/>}
      {prog && <div style={{ marginTop: 10 }}><Programme P={P} prog={prog} rang={info.rang}/></div>}
    </div>; }}>
    {({ tous, points, zone }) => {
      const b = bilanRobot(a, paires(tous).map(t => decoderProgramme(P, t)));
      const jeu = (prog, texte) => <button type="button" data-jouer onClick={() => jouer(prog)} style={{ ...stylePetitBouton(false), minHeight: 44 }}>{info.enCours ? 'Arrêter' : texte}</button>;
      return <div data-bilan-sim style={{ display: 'grid', gap: 10, fontSize: 16, lineHeight: 1.45 }}>
        {!points && <p style={{ margin: 0 }}>{P.depart} Le robot fait exactement ce qui est écrit.</p>}
        {points && b.programmes.slice(0, 4).map((g, i) => <div key={g.p.join('>')} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', border: `1.5px solid ${zone && g.ok ? VERT : KIT.bord}`, borderRadius: 12, padding: '6px 10px' }}>
          <b>{zone && g.ok ? '✓ ' : ''}Programme {i + 1} : {g.nb} élève{g.nb > 1 ? 's' : ''}</b>{jeu(g.p, 'Lancer le robot')}</div>)}
        {points && b.programmes.length > 4 && <p style={{ margin: 0, color: KIT.txt2 }}>Les 4 programmes les plus fréquents sont affichés.</p>}
        {zone && <>
          {b.total > 0 && <Barre titre="Programme juste" nb={b.reussis} total={b.total}/>}
          {b.fautes.slice(0, 5).map(f => <Barre key={f.code} titre={f.titre} nb={f.nb} total={b.total} couleur={ORANGE}/>)}
          {jeu(P.bon, 'Lancer un programme juste')}</>}
      </div>;
    }}
  </CadreClasse>;
}
