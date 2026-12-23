import { useEffect, useState } from 'react';
import { KIT, styleBouton } from '../commun';

// Injection animée : les bandes traversent la colonne, le détecteur trace le chromatogramme.
// Étalon interne : le rapport des aires ne dépend pas du volume injecté.
// Normalisation interne : les % d'aire ne sont pas les % massiques tant qu'on n'a pas corrigé par K.

const fr = (x, n = 2) => x.toFixed(n).replace('.', ',');
const T_MAX = 3.6;
const COL_X = 70, COL_L = 250;

// aire par unité de masse, à partir des données de l'exemple
const NI = [
  { nom: 'Éthanol', col: '#2a9d8f', tr: 1.2, rep: 155000 / 50.1 },
  { nom: 'Toluène', col: '#e63946', tr: 2.1, rep: 527000 / 20.1 },
  { nom: 'Acétate de butyle', col: '#6a4c93', tr: 3.0, rep: 318000 / 29.8 },
];

export default function InjectionVivante({ methode }) {
  const ei = methode === 'ei';
  const [vol, setVol] = useState(1);
  const [cA, setCA] = useState(10);
  const [pTol, setPTol] = useState(20);
  const [t, setT] = useState(T_MAX);
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    if (essai === 0 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let id, debut = null;
    const pas = (now) => {
      if (debut === null) debut = now;
      const x = Math.min(T_MAX, (now - debut) / 1000);
      setT(x);
      if (x < T_MAX) id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [essai]);

  const masses = [(100 - pTol) * 0.627, pTol, (100 - pTol) * 0.373];
  const pics = ei
    ? [{ nom: 'Étalon interne (paracétamol)', col: '#64748b', tr: 1.2, aire: 29.25 * vol },
       { nom: 'Composé A (benzoïne)', col: '#e63946', tr: 2.4, aire: 17.22 / 10.2 * cA * vol }]
    : NI.map((c, i) => ({ ...c, aire: c.rep * masses[i] * vol }));
  const hMax = ei ? 17.22 / 10.2 * 20 * 2 : 527000 / 20.1 * 70 * 2 * 0.6;
  const x = (min) => 30 + min / T_MAX * 310;
  const y = (min) => {
    const s = pics.reduce((h, p) => h + p.aire * Math.exp(-0.5 * ((min - p.tr) / 0.09) ** 2), 0);
    return 236 - Math.min(110, s / hMax * 110);
  };
  const N = Math.max(2, Math.round(t / T_MAX * 240));
  const trace = Array.from({ length: N }, (_, i) => i * t / (N - 1))
    .map((m, i) => `${i ? 'L' : 'M'}${x(m).toFixed(1)} ${y(m).toFixed(1)}`).join(' ');
  const somme = pics.reduce((s, p) => s + p.aire, 0);
  const fini = t >= T_MAX;

  const curseur = (lab, val, set, min, max, pas, col, aff) => (
    <label style={{ display: 'block', marginTop: 8, fontSize: 14, fontWeight: 600, color: KIT.txt }}>
      {lab} : {aff}
      <input type="range" min={min} max={max} step={pas} value={val} aria-label={lab}
        onChange={e => { set(+e.target.value); setT(T_MAX); setEssai(0); }}
        style={{ width: '100%', minHeight: 32, accentColor: col }} />
    </label>);
  const barre = (titre, parts) => (
    <div style={{ marginTop: 8 }}>
      <div style={{ fontSize: 13, color: KIT.txt }}>{titre}</div>
      <div style={{ display: 'flex', height: 24, borderRadius: 6, overflow: 'hidden' }}>
        {parts.map((p, i) => (
          <div key={NI[i].nom} style={{ width: `${p}%`, background: NI[i].col, color: '#fff', fontSize: 12, fontWeight: 700, textAlign: 'center', lineHeight: '24px', whiteSpace: 'nowrap', overflow: 'hidden', transition: 'width .2s' }}>
            {p >= 9 ? `${fr(p, 1)} %` : ''}
          </div>))}
      </div>
    </div>);

  return (
    <div style={{ border: '1px solid var(--color-border-tertiary)', borderRadius: 12, padding: 12, marginBottom: 16, maxWidth: 520, marginInline: 'auto' }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: KIT.txt, marginBottom: 6 }}>L’injection en direct</div>
      <svg className="sans-zoom" width="100%" viewBox="0 0 360 262" role="img"
        aria-label={`Injection dans la colonne et chromatogramme, ${pics.length} espèces`} style={{ display: 'block' }}>
        {/* seringue */}
        <rect x="8" y="30" width="44" height="18" rx="3" fill="#fff" stroke="#475569" strokeWidth="1.5" />
        <rect x="10" y="32" width={20 * vol} height="14" fill="#f4c95d" />
        <line x1="52" y1="39" x2={COL_X} y2="39" stroke="#475569" strokeWidth="2" />
        <text x="30" y="22" textAnchor="middle" fontSize="13" fill="#475569">seringue</text>
        {/* colonne */}
        <rect x={COL_X} y="26" width={COL_L} height="26" rx="13" fill="#eef2f7" stroke="#475569" strokeWidth="1.5" />
        <text x={COL_X + COL_L / 2} y="18" textAnchor="middle" fontSize="13" fill="#475569">colonne</text>
        {pics.map(p => (t < p.tr && essai > 0
          ? <ellipse key={p.nom} cx={COL_X + 10 + t / p.tr * (COL_L - 20)} cy="39" rx={5 + 3 * vol} ry="10" fill={p.col} opacity="0.85" />
          : null))}
        {/* détecteur */}
        <rect x={COL_X + COL_L + 6} y="24" width="28" height="30" rx="5" fill="#334155" />
        <circle cx={COL_X + COL_L + 20} cy="39" r="6" fill={pics.some(p => Math.abs(t - p.tr) < 0.15) ? '#facc15' : '#94a3b8'} />
        <text x="358" y="70" textAnchor="end" fontSize="12" fill="#475569">détecteur</text>
        {/* chromatogramme */}
        <line x1="30" y1="236" x2="345" y2="236" stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="30" y1="236" x2="30" y2="110" stroke="#94a3b8" strokeWidth="1.5" />
        {[1, 2, 3].map(m => <text key={m} x={x(m)} y="251" textAnchor="middle" fontSize="12" fill="#64748b">{m}</text>)}
        <text x="345" y="259" textAnchor="end" fontSize="12" fill="#64748b">t (min)</text>
        <path d={trace} fill="none" stroke="#1d4ed8" strokeWidth="2" />
        {pics.map(p => (t >= p.tr
          ? <circle key={p.nom} cx={x(p.tr)} cy={y(p.tr) - 9} r="5.5" fill={p.col} />
          : null))}
      </svg>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 14px', fontSize: 13, color: KIT.txt }}>
        {pics.map(p => (
          <span key={p.nom}><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 5, background: p.col, marginRight: 5 }} />{p.nom.replace(/ \(.*/, '')}{ei ? ` : aire ${t >= p.tr ? fr(p.aire, 1) : '…'}` : ''}</span>))}
      </div>
      <div style={{ textAlign: 'center', margin: '8px 0 0' }}>
        <button onClick={() => { setT(0); setEssai(e => e + 1); }} style={styleBouton(true, '#2a9d8f')}>Injecter</button>
      </div>
      {curseur('Volume injecté', vol, setVol, 0.5, 2, 0.1, '#d99a1e', `${fr(vol, 1)} µL`)}
      {ei
        ? curseur('Concentration de A dans la solution', cA, setCA, 2, 20, 0.5, '#e63946', `${fr(cA, 1)} mg/L`)
        : curseur('Toluène dans le mélange (réel)', pTol, setPTol, 5, 70, 1, '#e63946', `${pTol} %`)}
      {ei ? (
        <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 8, background: '#e8f8f5', color: '#14584f', textAlign: 'center', fontSize: 15 }}>
          Aire de A rapportée à celle de l’étalon : <b>{fini ? fr(pics[1].aire / pics[0].aire, 3) : '…'}</b>
          <div style={{ fontSize: 13, marginTop: 3 }}>Changez le volume injecté, puis la concentration : qu’est-ce qui fait bouger ce rapport ?</div>
        </div>
      ) : (<>
        {barre('Part de chaque pic dans l’aire totale', pics.map(p => p.aire / somme * 100))}
        {barre('Pourcentage massique réel', masses)}
        <div style={{ fontSize: 13, color: KIT.txt, marginTop: 6, textAlign: 'center' }}>Les deux barres diffèrent : le détecteur ne répond pas de la même façon à chaque espèce, d’où le coefficient K.</div>
      </>)}
    </div>
  );
}
