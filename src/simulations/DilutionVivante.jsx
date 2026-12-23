// Dilution à la main : on aspire la solution mère à la pipette, on la verse dans la fiole, puis on complète à la pissette sans dépasser le trait.
import { useEffect, useRef, useState } from "react";
import { KIT, Frac, styleBouton, stylePetitBouton } from "../commun";
import { Fiole } from "./solutionsVue";
import { fr, TM, concFille, teinte } from "./solutionsModele";

const VIOLET = '#7b2d8e';
const lisse = x => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const calme = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fg = t => fr(t, t < 0.01 ? 4 : 3);
const neuf = phase => ({ phase, a: 0, niv: phase === 'fini' ? 1 : 0, tient: false, auto: false });

export default function DilutionVivante({ D, manuel = true }) {
  const cle = `${D.Vm}|${D.Vf}`, nm = Math.max(0.05, D.Vm / D.Vf);
  const [prev, setPrev] = useState(cle), [E, setE] = useState(() => neuf('fini'));
  if (prev !== cle) { setPrev(cle); setE(neuf('fini')); }
  const enMouvement = E.phase === 'aspire' || E.phase === 'vide' || (E.phase === 'completer' && (E.tient || E.auto));
  const dernier = useRef(null);
  useEffect(() => {
    if (!enMouvement) return undefined;
    let id;
    dernier.current = null;
    const pas = now => {
      const dt = dernier.current === null ? 0 : Math.min(0.05, (now - dernier.current) / 1000); dernier.current = now;
      setE(e => {
        if (e.phase === 'aspire') { const a = e.a + dt / 1.6; return a >= 1 ? { ...e, phase: 'verser', a: 0 } : { ...e, a }; }
        if (e.phase === 'vide') { const a = e.a + dt / 2; return a >= 1 ? { ...e, phase: 'completer', a: 0, niv: nm } : { ...e, a, niv: nm * lisse((a - 0.35) / 0.65) }; }
        if (e.phase !== 'completer') return e;
        const niv = e.niv + dt * (e.niv < 0.86 ? 0.3 : 0.045);
        if (e.auto && niv >= 1) return { ...e, phase: 'fini', niv: 1, tient: false, auto: false };
        return niv > 1.03 ? { ...e, phase: 'rate', niv: 1.03, tient: false } : { ...e, niv };
      });
      id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [enMouvement, nm]);
  // automatique : on enchaîne les étapes
  useEffect(() => {
    if (!E.auto || E.phase !== 'verser') return undefined;
    const t = setTimeout(() => setE(e => ({ ...e, phase: 'vide', a: 0 })), 250);
    return () => clearTimeout(t);
  }, [E.auto, E.phase]);

  const refaire = auto => setE(calme() && auto ? neuf('fini') : { ...neuf(auto ? 'aspire' : 'pipeter'), auto });
  const lacher = () => setE(e => (e.phase !== 'completer' || !e.tient ? e : Math.abs(e.niv - 1) <= 0.015 ? { ...e, phase: 'fini', niv: 1, tient: false } : e.niv > 1.015 ? { ...e, phase: 'rate', tient: false } : { ...e, tient: false }));
  const agir = () => setE(e => (e.phase === 'pipeter' ? { ...e, phase: 'aspire', a: 0 } : e.phase === 'verser' ? { ...e, phase: 'vide', a: 0 } : e));

  const { phase, a, niv } = E, tf = concFille(TM, D.Vm, D.Vf), F = D.Vm > 0 ? D.Vf / D.Vm : null;
  const cCur = niv > 0 ? Math.min(TM, TM * D.Vm / (niv * D.Vf)) : 0;
  // position de la pipette (pointe) : posée, au-dessus du bécher ou dans le col
  const BECHER = [72, 392], COL = [300, 190];
  const vers = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u - Math.sin(Math.PI * u) * 40];
  const pointe = phase === 'aspire' || phase === 'pipeter' ? BECHER : phase === 'verser' ? [130, 260] : phase === 'vide' ? vers([130, 260], COL, lisse(a / 0.35)) : [150, 190];
  const rempli = phase === 'aspire' ? lisse(a) : phase === 'verser' ? 1 : phase === 'vide' ? 1 - lisse((a - 0.35) / 0.65) : 0;
  const pipette = phase === 'aspire' || phase === 'pipeter' || phase === 'verser' || phase === 'vide';
  const consigne = {
    pipeter: 'Touchez la pipette pour aspirer la solution mère.', aspire: 'La pipette se remplit jusqu’à son trait.',
    verser: 'Touchez la fiole pour y vider la pipette.', vide: 'Toute la solution prélevée passe dans la fiole.',
    completer: E.auto ? 'On complète avec de l’eau distillée, goutte à goutte à la fin.' : niv > 0.985 ? 'Vous y êtes : lâchez !' : 'Maintenez la pissette pour ajouter de l’eau. Lâchez pile au trait de jauge.',
    rate: 'Trait dépassé : le volume n’est plus exact, la dilution est à recommencer.', fini: 'La solution fille est prête : agitée, elle a la même teinte partout.',
  }[phase];
  return (
    <div>
      <svg viewBox="0 0 410 450" role="img" className="sans-zoom" aria-label={`Dilution : ${fr(D.Vm, 1)} mL de solution mère dans une fiole de ${D.Vf} mL. ${consigne}`} style={{ display: 'block', width: '100%', maxWidth: 420, margin: '0 auto', background: 'linear-gradient(180deg,#f8fafc,#eef2ff)', border: `1.5px solid ${KIT.bord}`, borderRadius: 14, userSelect: 'none', WebkitUserSelect: 'none' }}>
        <rect x="6" y="412" width="398" height="8" rx="4" fill="#b08968"/>
        {/* solution mère */}
        <rect x="20" y={330 + (phase === 'pipeter' ? 0 : 10 * (D.Vm / 25))} width="104" height={82 - (phase === 'pipeter' ? 0 : 10 * (D.Vm / 25))} fill={VIOLET} opacity={teinte(TM)}/>
        <path d="M14 296 Q20 298 20 304 V404 Q20 412 30 412 H114 Q124 412 124 404 V300" fill="none" stroke="#0f172a" strokeWidth="3"/>
        <text x="72" y="436" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a">solution mère</text>
        <g transform="translate(0 140)" onClick={agir} style={{ cursor: phase === 'verser' ? 'pointer' : 'default' }}>
          <rect x="196" y="10" width="210" height="270" fill="transparent"/>
          <Fiole cx={300} niveau={Math.min(1.03, niv)} couleur={VIOLET} alpha={teinte(cCur)} pts={0} solide={0} volume={D.Vf} id="dil"/>
        </g>
        {pipette && <g transform={`translate(${pointe[0]} ${pointe[1]})`} onClick={agir} onMouseDown={e => e.preventDefault()} role="button" tabIndex={0} aria-label="Pipette jaugée" onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); agir(); } }} style={{ cursor: 'pointer' }}>
          <rect x="-24" y="-190" width="48" height="190" fill="transparent"/>
          {rempli > 0 && <rect x="-3.5" y={-118 * rempli} width="7" height={118 * rempli} fill={VIOLET} opacity={teinte(TM)}/>}
          {rempli > 0.3 && <ellipse cx="0" cy="-64" rx="10" ry="22" fill={VIOLET} opacity={teinte(TM) * lisse((rempli - 0.3) / 0.3)}/>}
          <path d="M-2 0 L-4 -40 Q-13 -48 -12 -64 Q-13 -80 -4 -88 V-150 H4 V-88 Q13 -80 12 -64 Q13 -48 4 -40 L2 0 Z" fill="none" stroke="#334155" strokeWidth="2"/>
          <line x1="-6" y1="-118" x2="6" y2="-118" stroke="#b91c1c" strokeWidth="2.5"/>
          <ellipse cx="0" cy="-166" rx="14" ry="17" fill="#f97316" stroke="#9a3412" strokeWidth="2"/>
        </g>}
        {phase === 'completer' && <g transform="translate(150 132)" onPointerDown={e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); setE(x => ({ ...x, tient: true, auto: false })); }} onPointerUp={lacher} onPointerCancel={lacher} onContextMenu={e => e.preventDefault()}
          role="button" tabIndex={0} aria-label="Pissette d’eau distillée (maintenir)" onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); setE(x => ({ ...x, tient: true, auto: false })); } }} onKeyUp={lacher} style={{ cursor: 'pointer', touchAction: 'none' }}>
          <rect x="-58" y="-60" width="112" height="140" fill="transparent"/>
          <path d="M-26 -16 H22 Q30 -16 30 -6 V58 Q30 68 20 68 H-24 Q-34 68 -34 58 V-6 Q-34 -16 -26 -16 Z" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2.5"/>
          <rect x="-12" y="-30" width="20" height="14" fill="#0284c7"/>
          <path d="M-2 -30 Q0 -50 30 -44 L150 32" fill="none" stroke="#0284c7" strokeWidth="5" strokeLinecap="round"/>
          <text x="-2" y="22" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">eau</text>
          <text x="-2" y="40" textAnchor="middle" fontSize="12" fill="#0f172a">distillée</text>
        </g>}
        {phase === 'completer' && (E.tient || E.auto) && (niv < 0.86 ? <path d="M300 164 V206" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round"/> : [0, 1, 2].map(i => <circle key={i} cx="300" cy={172 + ((niv * 400 + i * 12) % 36)} r="4" fill="#38bdf8"/>))}
        {phase === 'vide' && a > 0.35 && [0, 1, 2].map(i => <circle key={i} cx="300" cy={180 + ((a * 260 + i * 16) % 46)} r="4" fill={VIOLET}/>)}
        {/* loupe sur le trait de jauge */}
        {(phase === 'completer' || phase === 'rate') && niv > 0.86 && <g transform="translate(346 80)">
          <clipPath id="dil-loupe"><circle r="48"/></clipPath>
          <circle r="48" fill="#fff"/>
          <g clipPath="url(#dil-loupe)">
            <path d={`M-20 ${(1 - niv) * 420} Q0 ${(1 - niv) * 420 + 9} 20 ${(1 - niv) * 420} V60 H-20 Z`} fill={VIOLET} opacity={Math.max(0.25, teinte(cCur))}/>
            <path d="M-20 -60 V60 M20 -60 V60" stroke="#0f172a" strokeWidth="3"/>
            <path d="M-20 4 H20" stroke="#b91c1c" strokeWidth="3"/>
          </g>
          <circle r="48" fill="none" stroke="#334155" strokeWidth="4"/>
        </g>}
      </svg>
      <div role="status" aria-live="polite" style={{ marginTop: 8, fontSize: 14.5, fontWeight: 700, color: phase === 'rate' ? '#b91c1c' : phase === 'fini' ? '#15803d' : '#4338ca', lineHeight: 1.5 }}>{consigne}</div>
      {manuel && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
        <button type="button" onClick={() => refaire(false)} style={{ ...styleBouton(true, '#4338ca'), minHeight: 42 }}>{phase === 'fini' ? 'Faire la dilution à la main' : 'Recommencer'}</button>
        <button type="button" onClick={() => refaire(true)} style={{ ...stylePetitBouton(false), minHeight: 42 }}>▶ Voir la préparation</button>
      </div>}
      <div style={{ marginTop: 8, fontSize: 14.5, lineHeight: 1.7, color: KIT.txt }}>
        <div>On prélève <strong>V<sub>m</sub> = {fr(D.Vm, 1)} mL</strong>, soit une masse de soluté m = {fr(TM, 2)} × {fr(D.Vm, 1)} = <strong>{fr(TM * D.Vm, 1)} mg</strong>.</div>
        <div style={{ fontWeight: 700, color: '#0f766e', fontSize: 15.5 }}>t<sub>f</sub> = <Frac haut="m" bas={<>V<sub>f</sub></>}/> = <Frac haut={`${fr(TM * D.Vm, 1)} mg`} bas={`${D.Vf} mL`}/> = {fg(tf)} g/L</div>
        <div style={{ fontWeight: 800, color: '#15803d' }}>Facteur de dilution F = {F === null ? '—' : fr(F, F < 10 && F !== Math.round(F) ? 1 : 0)}</div>
      </div>
    </div>);
}
