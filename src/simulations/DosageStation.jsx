// Poste de dosage : on fait les dosages un à un (burette, erlenmeyer) et chaque résultat tombe sur l’axe des concentrations.
import { useEffect, useState } from "react";
import { KIT, stylePetitBouton } from "../commun";

const fr = (x, d) => x.toFixed(d).replace('.', ',');
const VERT = '#0f766e';

export default function DosageStation({ valeurs, depart = 0, moyenne = false, bande = false, onFini }) {
  const n = valeurs.length;
  const [fait, setFait] = useState(Math.min(depart, n));
  const [p, setP] = useState(null); // avancement du dosage en cours (0 à 1)
  const [suite, setSuite] = useState(false);
  const enCours = p !== null;

  const lancer = () => {
    if (fait >= n || enCours) return;
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFait(fait + 1); if (fait + 1 >= n) onFini?.(); return;
    }
    setP(0);
  };
  useEffect(() => {
    if (p === null) return undefined;
    const duree = suite ? 350 : 1300;
    let id, avant = null;
    const pas = now => {
      const dt = avant === null ? 0 : Math.min(50, now - avant); avant = now;
      setP(x => (x === null ? null : Math.min(1, x + dt / duree)));
      id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [p === null, suite]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (p !== 1) return undefined;
    const id = setTimeout(() => {
      const k = fait + 1; setFait(k); setP(suite && k < n ? 0 : null);
      if (k >= n) { setSuite(false); onFini?.(); }
    }, suite ? 40 : 250);
    return () => clearTimeout(id);
  }, [p, fait, suite, n]); // eslint-disable-line react-hooks/exhaustive-deps

  const vus = valeurs.slice(0, fait);
  const bas = Math.min(...valeurs) - 0.002, haut = Math.max(...valeurs) + 0.002;
  const X = c => 30 + (c - bas) / (haut - bas) * 420;
  const pasAxe = (haut - bas) > 0.05 ? 0.02 : (haut - bas) > 0.02 ? 0.01 : 0.005;
  const grads = [];
  for (let c = Math.ceil(bas / pasAxe) * pasAxe; c <= haut; c += pasAxe) grads.push(c);
  const piles = {};
  const points = vus.map(c => { const b = Math.round(X(c) / 13); piles[b] = (piles[b] || 0) + 1; return { x: X(c), h: piles[b] }; });
  const haute = Math.max(1, ...points.map(q => q.h)), ecartY = Math.min(13, 100 / haute);
  const m = fait ? vus.reduce((s, x) => s + x, 0) / fait : 0;
  const u = fait > 1 ? Math.sqrt(vus.reduce((a, x) => a + (x - m) ** 2, 0) / (fait - 1) / fait) : 0;

  const cible = valeurs[Math.min(fait, n - 1)];
  const q = enCours ? p : fait ? 1 : 0;
  const volEq = (enCours ? cible : fait ? valeurs[fait - 1] : cible) * 100;
  const vol = volEq * q;
  const yNiveau = 26 + vol / 25 * 150;
  const rose = q >= 0.97;
  return (
    <div>
      <svg viewBox="0 0 480 380" role="img" className="sans-zoom" aria-label={`Poste de dosage : ${fait} dosage${fait > 1 ? 's' : ''} sur ${n} réalisé${fait > 1 ? 's' : ''}.`}
        style={{ display: 'block', width: '100%', maxWidth: 480, margin: '0 auto', background: 'linear-gradient(180deg,#f0fdfa,#fff)', borderRadius: 12 }}>
        {/* potence et burette */}
        <rect x="78" y="10" width="7" height="220" rx="3" fill="#94a3b8" /><rect x="52" y="228" width="130" height="8" rx="4" fill="#64748b" /><rect x="84" y="62" width="46" height="7" rx="3" fill="#64748b" />
        <rect x="131" y="18" width="22" height="162" rx="5" fill="#fff" stroke="#475569" strokeWidth="2.5" />
        <rect x="134" y={yNiveau} width="16" height={Math.max(0, 177 - yNiveau)} fill="#bae6fd" />
        {[0, 5, 10, 15, 20, 25].map(v => <g key={v}><line x1="131" x2="141" y1={26 + v * 6} y2={26 + v * 6} stroke="#475569" /><text x="160" y={30 + v * 6} fontSize="12.5" fill={KIT.txt2}>{v}</text></g>)}
        <path d="M 137 180 L 140 192 H 144 L 147 180" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
        <rect x="128" y="182" width="28" height="6" rx="3" fill={enCours && p < 1 ? '#16a34a' : '#475569'} transform={enCours && p < 1 ? 'rotate(90 142 185)' : undefined} />
        {enCours && p < 0.97 && <circle cx="142" cy={194 + (p * 23 % 1) * 20} r="3" fill="#38bdf8" />}
        {/* erlenmeyer */}
        <path d={`M 106 ${228 - 14 - q * 5} L 178 ${228 - 14 - q * 5} L 182 222 Q 184 227 178 227 H 106 Q 100 227 102 222 Z`} fill={rose ? '#f9a8d4' : '#e0f2fe'} />
        <path d="M 131 198 V 206 L 102 222 Q 100 227 106 227 H 178 Q 184 227 182 222 L 153 206 V 198" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
        {/* résultat du dosage */}
        <rect x="222" y="46" width="236" height="120" rx="12" fill="#fff" stroke="#cbd5e1" />
        <text x="340" y="74" textAnchor="middle" fontSize="15" fontWeight="700" fill={KIT.txt2}>dosage n° {Math.min(n, enCours ? fait + 1 : Math.max(fait, 1))} sur {n}</text>
        <text x="340" y="106" textAnchor="middle" fontSize="17" fill={KIT.txt}>V versé = {fr(vol, 2)} mL</text>
        <text x="340" y="144" textAnchor="middle" fontSize="21" fontWeight="800" fill={rose ? VERT : '#94a3b8'}>{rose ? `c = ${fr(volEq / 100, 4)} mol/L` : 'c = …'}</text>
        {/* axe des concentrations */}
        {bande && fait > 1 && <rect x={X(m - u)} y="252" width={Math.max(1, X(m + u) - X(m - u))} height="96" fill={VERT} opacity="0.16" />}
        <line x1="20" x2="460" y1="348" y2="348" stroke="#475569" strokeWidth="1.8" />
        {grads.map(c => <g key={c}><line x1={X(c)} x2={X(c)} y1="348" y2="354" stroke="#475569" /><text x={X(c)} y="368" textAnchor="middle" fontSize="13" fill={KIT.txt2}>{fr(c, 3)}</text></g>)}
        <text x="466" y="252" textAnchor="end" fontSize="13" fill={KIT.txt2}>c (mol/L)</text>
        {points.map((pt, i) => <circle key={i} cx={pt.x} cy={348 - 7 - (pt.h - 1) * ecartY} r="6" fill={i === fait - 1 ? '#f97316' : VERT} stroke="#fff" strokeWidth="1.3" />)}
        {moyenne && fait > 0 && <><line x1={X(m)} x2={X(m)} y1="246" y2="348" stroke="#0f172a" strokeWidth="2" strokeDasharray="5 3" /><text x={X(m)} y="242" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a">x̄</text></>}
      </svg>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 8 }}>
        <button type="button" onClick={() => { setSuite(false); lancer(); }} disabled={enCours || fait >= n} style={{ ...stylePetitBouton(true, VERT), minHeight: 42, opacity: enCours || fait >= n ? 0.5 : 1 }}>▶ Faire un dosage</button>
        <button type="button" onClick={() => { setSuite(true); lancer(); }} disabled={fait >= n} style={{ ...stylePetitBouton(false), minHeight: 42, opacity: fait >= n ? 0.5 : 1 }}>Tous à la suite</button>
        <button type="button" onClick={() => { setFait(0); setP(null); setSuite(false); }} disabled={!fait && !enCours} style={{ ...stylePetitBouton(false), minHeight: 42 }}>↺ Recommencer</button>
      </div>
      {bande && fait > 1 && <div style={{ textAlign: 'center', fontSize: 13.5, color: KIT.txt, marginTop: 4 }}>x̄ = {fr(m, 5)} mol/L · u = {fr(u, 5)} mol/L (bande verte : x̄ ± u)</div>}
    </div>);
}
