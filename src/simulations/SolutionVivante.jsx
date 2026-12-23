// Zoom dans la solution : des molécules qui bougent ; des AH cèdent leur H⁺ pendant que d’autres le reprennent (équilibre dynamique).
// La proportion dissociée suit α ; « ajouter de l’eau » fait monter le niveau et écarte les molécules.
import { useEffect, useState } from "react";
import { KIT, stylePetitBouton } from "../commun";
import * as M from "./acideFaibleModele";

const N = 30;
const alea = i => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
const calme = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fr = (x, d) => x.toFixed(d).replace('.', ',');
const fmtC = c => c.toPrecision(2).replace('.', ',');
const niveau = C => 70 + Math.max(0, Math.min(1, (Math.log10(C) + 3) / 2)) * 100; // 0,0010 : bécher plein ; 0,10 : peu d’eau

const rebond = x => (x < 0 ? -x : x > 1 ? 2 - x : x);
// un pas d’animation : les molécules dérivent ; de temps en temps l’une se dissocie pendant qu’un ion A⁻ reprend un H⁺ (le nombre dissocié ne change pas)
function avancer(m, dt, cible, nd) {
  const t = m.t + dt;
  const p = m.p.map(q => {
    const tourne = Math.random() < dt * 0.4;
    return { x: rebond(q.x + q.vx * dt * 0.07), y: rebond(q.y + q.vy * dt * 0.07), h: rebond(q.h - q.vx * dt * 0.2), k: rebond(q.k - q.vy * dt * 0.2), vx: tourne ? Math.random() - 0.5 : q.vx, vy: tourne ? Math.random() - 0.5 : q.vy };
  });
  let { ordre, dernier, flash } = m;
  if (nd > 0 && nd < N && t - dernier > 0.9) {
    const i = Math.floor(Math.random() * nd), j = nd + Math.floor(Math.random() * (N - nd));
    ordre = [...ordre]; [ordre[i], ordre[j]] = [ordre[j], ordre[i]]; dernier = t; flash = ordre[i];
  }
  return { t, p, ordre, dernier, flash, top: m.top + (cible - m.top) * Math.min(1, dt * 3) };
}

export default function SolutionVivante({ ac, alpha, C, pH, particules = true, concentrations = null, onC }) {
  const a = M.ACIDES[ac], nd = alpha > 0.999 ? N : alpha > 0 ? Math.max(1, Math.round(alpha * N)) : 0;
  const [w, setW] = useState(() => ({ t: 0, p: Array.from({ length: N }, (_, i) => ({ x: (i % 6 + 0.2 + 0.6 * alea(i)) / 6, y: (Math.floor(i / 6) + 0.2 + 0.6 * alea(i + 40)) / 5, h: alea(i + 80), k: alea(i + 120), vx: alea(i + 160) - 0.5, vy: alea(i + 200) - 0.5 })), ordre: Array.from({ length: N }, (_, i) => i), dernier: 0, flash: -1, top: niveau(C) }));
  const cible = niveau(C);
  useEffect(() => {
    if (calme()) return undefined;
    let id, avant = null;
    const pas = now => {
      const dt = avant === null ? 0 : Math.min(0.05, (now - avant) / 1000); avant = now;
      setW(m => avancer(m, dt, cible, nd));
      id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [cible, nd]);
  const top = calme() ? cible : w.top;
  const X = u => 30 + u * 290, Y = u => top + 16 + u * (262 - top);
  const dissocie = new Set(w.ordre.slice(0, nd));
  const i = concentrations ? concentrations.indexOf(C) : -1;
  const bouton = (libelle, c) => <button type="button" onClick={() => onC(c)} disabled={c == null} style={{ ...stylePetitBouton(c != null, '#0369a1'), minHeight: 42, opacity: c == null ? 0.45 : 1 }}>{libelle}</button>;
  const plus = concentrations && concentrations.filter(c => c < C).sort((x, y) => y - x)[0], moins = concentrations && concentrations.filter(c => c > C).sort((x, y) => x - y)[0];
  return (
    <div>
      <svg viewBox="0 0 480 300" role="img" className="sans-zoom" aria-label={`Zoom dans la solution d’${a.nom}${particules ? ` : ${N} molécules introduites, ${nd} ont cédé leur proton à l’eau` : ''}.`}
        style={{ display: 'block', width: '100%', maxWidth: 480, margin: '0 auto', background: 'linear-gradient(180deg,#f8fafc,#eef2ff)', borderRadius: 12 }}>
        <rect x="18" y={top} width="314" height={290 - top} fill="#bae6fd" opacity="0.45" /><line x1="18" x2="332" y1={top} y2={top} stroke="#38bdf8" strokeWidth="2.5" />
        <path d="M 8 30 Q 16 32 16 40 V 280 Q 16 290 26 290 H 324 Q 334 290 334 280 V 36" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
        {particules && w.p.map((q, j) => dissocie.has(j) ? (
          <g key={j}>
            <g transform={`translate(${X(q.x)} ${Y(q.y)})`}><circle r="12.5" fill="#1d4ed8" />{j === w.flash && w.t - w.dernier < 0.45 && <circle r="18" fill="none" stroke="#f97316" strokeWidth="2.5" />}<text y="4.5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">A⁻</text></g>
            <g transform={`translate(${X(q.h)} ${Y(q.k)})`}><circle r="9" fill="#dc2626" /><text y="4.5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">+</text></g>
          </g>
        ) : (
          <g key={j} transform={`translate(${X(q.x)} ${Y(q.y)}) rotate(${(q.h - 0.5) * 60})`}><rect x="-15" y="-10" width="30" height="20" rx="10" fill="#fdba74" stroke="#9a3412" strokeWidth="1.2" /><text y="4.5" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#431407">AH</text></g>
        ))}
        {!particules && <text x="176" y="210" textAnchor="middle" fontSize="44" fontWeight="800" fill="#0369a1" opacity="0.55">?</text>}
        {/* pH-mètre */}
        <rect x="352" y="96" width="116" height="78" rx="10" fill="#1e293b" /><rect x="360" y="104" width="100" height="44" rx="5" fill="#bbf7d0" />
        <text x="410" y="135" textAnchor="middle" fontSize="24" fontWeight="800" fill="#14532d">{pH == null ? '—' : fr(pH, 2)}</text>
        <text x="410" y="166" textAnchor="middle" fontSize="13" fill="#e2e8f0">pH-mètre</text>
        <path d="M 390 96 C 380 40 300 30 290 80" fill="none" stroke="#475569" strokeWidth="3" />
        <rect x="283" y="78" width="14" height="150" rx="6" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" /><circle cx="290" cy="232" r="9" fill="#c7d2fe" stroke="#475569" strokeWidth="1.5" />
        <text x="410" y="212" textAnchor="middle" fontSize="14" fontWeight="700" fill={KIT.txt}>C₀ = {fmtC(C)}</text>
        <text x="410" y="232" textAnchor="middle" fontSize="14" fill={KIT.txt2}>mol·L⁻¹</text>
      </svg>
      {concentrations && i >= 0 && <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 8 }}>{bouton('+ Ajouter de l’eau', plus ?? null)}{bouton('− Enlever de l’eau', moins ?? null)}</div>}
      {particules && <div style={{ fontSize: 13, color: KIT.txt2, textAlign: 'center', marginTop: 6, lineHeight: 1.5 }}><strong style={{ color: '#9a3412' }}>AH</strong> : acide intact · <strong style={{ color: '#1d4ed8' }}>A⁻</strong> : a cédé H⁺ · <strong style={{ color: '#dc2626' }}>+</strong> : ion H₃O⁺{nd > 0 && nd < N ? ' · les échanges ne s’arrêtent jamais' : ''}</div>}
    </div>);
}
