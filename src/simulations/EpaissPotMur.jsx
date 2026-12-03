// Vue — partie « Du pot au mur » de la simulation « Épaississants associatifs : ASE, HASE, HEUR » (BTS MDC).
// Deux bancs animés, calculés par le modèle pur (epaisseursAssociatifsModele.js) :
//  - BancBille : test de la bille (tenue en pot) dans deux tubes côte à côte ;
//  - BancMur : passage du rouleau puis repos sur le mur (traces qui s'effacent, bandes qui coulent).
// Aucune valeur plaquée : tout vient de la cinétique du réseau dλ/dt et de la peinture dosée.

import { useEffect, useMemo, useRef, useState } from "react";
import { KIT, styleBouton, stylePetitBouton, styleBoite, fmt, CarteParcours, Formule, Section } from "../commun";
import { puces } from "./Travail";
import { Pic } from "../Pictos";
import { POT_MUR, PRODUITS_POT_MUR, simulerBille, simulerMur, lambdaApresAgitation, etaDoses, lambdaStatio, PARAMS, vitesseStokes } from "./epaisseursAssociatifsModele";

const NB = " ";
const BLEU = "#1d4ed8", AMBRE = "#b45309", VIOLET = "#6d28d9", VERT = "#15803d", ROUGE = "#b91c1c", ORANGE = "#ea580c";

// Nombre avec n chiffres significatifs, virgule décimale.
function cs(x, n = 2) {
  if (!Number.isFinite(x)) return "–";
  if (x === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(x)));
  const d = Math.max(0, n - 1 - e);
  const f = Math.pow(10, n - 1 - e);
  return (Math.round(x * f) / f).toFixed(d).replace(".", ",");
}

function dosesDe(id, dosesAtelier) {
  if (id === "atelier") return dosesAtelier || { thixol: 0, coapur: 0 };
  return PRODUITS_POT_MUR[id].doses;
}
function nomDe(id, dosesAtelier) {
  if (id === "atelier") {
    const d = dosesAtelier || { thixol: 0, coapur: 0 };
    return `Ta peinture de l’atelier : Thixol ${fmt(d.thixol, 2)} % + Coapur ${fmt(d.coapur, 1)} %`;
  }
  return PRODUITS_POT_MUR[id].nom;
}
function couleurDe(doses) {
  if (doses.thixol > 0 && doses.coapur > 0) return VIOLET;
  if (doses.thixol > 0) return BLEU;
  if (doses.coapur > 0) return AMBRE;
  return "#64748b";
}

// Horloge de lecture : temps simulé t (s), vitesse de lecture partagée.
function useHorloge(tFin, vitesse) {
  const [t, setT] = useState(0);
  const [joue, setJoue] = useState(false);
  const raf = useRef(0);
  useEffect(() => {
    if (!joue) return undefined;
    let dernier = performance.now();
    const pas = (now) => {
      const dt = Math.min((now - dernier) / 1000, 0.05);
      dernier = now;
      let fini = false;
      setT((x) => { const y = x + dt * vitesse; if (y >= tFin) { fini = true; return tFin; } return y; });
      if (fini) setJoue(false); else raf.current = requestAnimationFrame(pas);
    };
    raf.current = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf.current);
  }, [joue, vitesse, tFin]);
  return { t, setT, joue, setJoue, fin: tFin > 0 && t >= tFin - 1e-9 };
}

// Image la plus proche de l'instant t (frames régulières de pas `pas`, dernière image possiblement décalée).
function imageA(frames, t) {
  if (!frames.length) return null;
  let lo = 0, hi = frames.length - 1;
  if (t >= frames[hi].t) return frames[hi];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (frames[m].t <= t) lo = m; else hi = m; }
  const a = frames[lo], b = frames[hi];
  const u = (t - a.t) / Math.max(1e-9, b.t - a.t);
  const mix = (k) => a[k] + (b[k] - a[k]) * u;
  return { ...a, t, z: a.z !== undefined ? mix("z") : undefined, eta: mix("eta"), I: a.I !== undefined ? mix("I") : undefined,
    traces: a.traces !== undefined ? mix("traces") : undefined,
    glissements: a.glissements ? a.glissements.map((g, i) => g + (b.glissements[i] - g) * u) : undefined };
}

function SegVitesse({ valeur, onChange }) {
  return (
    <div role="group" aria-label="Vitesse de lecture" style={{ display: "flex", gap: 4, alignItems: "center", flexWrap: "wrap" }}>
      <span style={{ fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>Lecture :</span>
      {[[1, "×1"], [4, "×4"], [16, "×16"]].map(([v, l]) => (
        <button key={v} type="button" aria-pressed={valeur === v} onClick={() => onChange(v)} style={{ ...stylePetitBouton(valeur === v, "#0369a1"), minHeight: 38 }}>{l}</button>
      ))}
    </div>
  );
}

function Mesure({ nom, valeur, couleur }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 6, fontSize: 13.5, padding: "2px 0", borderBottom: "1px dashed #e2e8f0" }}>
      <span style={{ color: KIT.txt2 }}>{nom}</span>
      <span style={{ fontWeight: 700, fontFamily: "ui-monospace, monospace", color: couleur || KIT.txt, whiteSpace: "nowrap" }}>{valeur}</span>
    </div>
  );
}

// ============================================================================
// Banc de la bille : deux tubes côte à côte.
// ============================================================================

const CX = 112; // abscisse du tube dans son schéma (viewBox 0 0 190 395)
const Y_SURF = 82, Y_FOND = 322; // la bille parcourt 10 cm entre ces deux ordonnées (centre de la bille)
const PX_CM = (Y_FOND - Y_SURF) / 10;
const R_BILLE = 7;

function dessinerTube(i, { doses, img, lance, agite, fini, tChute, pulse }) {
  const cx = CX;
  const couleur = couleurDe(doses);
  const gel = doses.thixol > 0 && doses.coapur > 0 ? "#ede9fe" : doses.thixol > 0 ? "#dbeafe" : doses.coapur > 0 ? "#fef3c7" : "#f1f5f9";
  const yB = lance && img ? Y_SURF + (img.z / POT_MUR.hauteurTube) * (Y_FOND - Y_SURF) : 52;
  // Chronophotographie : une position toutes les 5 s jusqu'à l'instant courant.
  const fantomes = [];
  if (lance && img && img.frames) {
    for (let s = 5; s < img.t - 0.01; s += 5) {
      const f = imageA(img.frames, s);
      fantomes.push(Y_SURF + (f.z / POT_MUR.hauteurTube) * (Y_FOND - Y_SURF));
    }
  }
  return (
    <g key={i}>
      {/* règle graduée en cm, à gauche du tube */}
      {Array.from({ length: 11 }, (_, k) => {
        const y = Y_SURF + k * PX_CM;
        return (
          <g key={k}>
            <line x1={cx - 52} x2={cx - (k % 2 === 0 ? 40 : 45)} y1={y} y2={y} stroke="#475569" strokeWidth="1.5" />
            {k % 2 === 0 && <text x={cx - 56} y={y + 5} textAnchor="end" fontSize="15" fill="#475569">{k}</text>}
          </g>
        );
      })}
      <line x1={cx - 52} x2={cx - 52} y1={Y_SURF} y2={Y_FOND} stroke="#475569" strokeWidth="1.5" />
      {<text x={cx - 52} y={Y_FOND + 26} textAnchor="middle" fontSize="15" fill="#475569">cm</text>}
      {/* éprouvette : verre, gel, ménisque */}
      <path d={`M${cx - 30},40 V${Y_FOND + 6} a30,18 0 0 0 60,0 V40`} fill={gel} stroke="none" />
      <rect x={cx - 30} y={40} width={60} height={Y_SURF - 46} fill="#ffffff" />
      <path d={`M${cx - 30},${Y_SURF - 6} Q${cx},${Y_SURF + 2} ${cx + 30},${Y_SURF - 6}`} fill={gel} stroke={couleur} strokeWidth="1.2" />
      <path d={`M${cx - 30},36 V${Y_FOND + 6} a30,18 0 0 0 60,0 V36`} fill="none" stroke="#64748b" strokeWidth="2.5" />
      <path d={`M${cx - 36},36 H${cx + 36}`} stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
      <rect x={cx - 24} y={46} width={6} height={Y_FOND - 50} rx={3} fill="#ffffff" opacity="0.55" />
      {/* traces d'agitation (le gel a été remué à la spatule) */}
      {agite && lance && img && img.t < 20 && (
        <g opacity={Math.max(0, 1 - img.t / 20)} stroke={couleur} strokeWidth="2" fill="none" strokeLinecap="round">
          <path d={`M${cx - 16},${Y_SURF + 60} q16,-14 32,0`} />
          <path d={`M${cx + 16},${Y_SURF + 120} q-16,14 -32,0`} />
          <path d={`M${cx - 16},${Y_SURF + 180} q16,-14 32,0`} />
        </g>
      )}
      {/* positions passées */}
      {fantomes.map((y, k) => <circle key={k} cx={cx} cy={y} r={R_BILLE - 1} fill="none" stroke="#475569" strokeWidth="1.2" strokeDasharray="2 2" opacity="0.7" />)}
      {/* bille */}
      {!lance && pulse && <circle className="ep-pulse" cx={cx} cy={yB} r={R_BILLE + 7} fill="none" stroke={ORANGE} strokeWidth="2.5" />}
      {!lance && <line x1={cx} x2={cx} y1={20} y2={yB - R_BILLE} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />}
      <circle cx={cx} cy={yB} r={R_BILLE} fill={`url(#ep-acier${i})`} stroke="#334155" strokeWidth="1" />
      {fini && tChute !== null && (
        <g>
          <rect x={cx - 50} y={Y_FOND + 30} width={100} height={28} rx={8} fill="#f0fdf4" stroke="#86efac" />
          <text x={cx} y={Y_FOND + 50} textAnchor="middle" fontSize="15" fontWeight="700" fill={VERT}>{`fond : ${cs(tChute, 2)} s`}</text>
        </g>
      )}
    </g>
  );
}

function Tube({ i, id, setId, choix, dosesAtelier, agitable, vitesse, onEssai, pulse }) {
  const doses = dosesDe(id, dosesAtelier);
  const [agite, setAgite] = useState(false);
  const [lance, setLance] = useState(false);
  const sim = useMemo(() => simulerBille({ doses, lambda0: agite ? lambdaApresAgitation() : 1, tMax: 600 }), [doses, agite]);
  const H = useHorloge(sim.tFin, vitesse);
  const img = lance ? imageA(sim.frames, H.t) : null;
  const fini = lance && H.fin;
  const signale = useRef("");
  useEffect(() => {
    const cle = `${id}-${agite}`;
    if (fini && onEssai && signale.current !== cle) { signale.current = cle; onEssai({ id, agite, tChute: sim.tChute }); }
  }, [fini, id, agite, sim.tChute, onEssai]);
  const lacher = (ag) => { setAgite(ag); setLance(true); H.setT(0); H.setJoue(true); };
  const changer = (nv) => { setLance(false); H.setJoue(false); H.setT(0); setAgite(false); setId(nv); };
  const avecReseau = doses.thixol > 0;
  const enCours = lance && img;
  const svg = dessinerTube(i, { doses, img: img ? { ...img, frames: sim.frames } : null, lance, agite, fini, tChute: sim.tChute, pulse: pulse && !lance });
  const html = (
      <div style={{ ...styleBoite, padding: "8px 10px", minWidth: 0 }}>
        {choix ? (
          <label style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>
            Tube {i === 0 ? "de gauche" : "de droite"}
            <select value={id} onChange={(e) => changer(e.target.value)} style={{ display: "block", width: "100%", minHeight: 42, marginTop: 4, fontSize: 14 }}>
              {choix.map((c) => <option key={c} value={c}>{nomDe(c, dosesAtelier)}</option>)}
            </select>
          </label>
        ) : (
          <div style={{ fontWeight: 800, color: couleurDe(doses), fontSize: 14.5 }}>{nomDe(id, dosesAtelier)}</div>
        )}
        <div style={{ fontSize: 13, color: KIT.txt2, margin: "4px 0 6px" }}>
          Viscosimètre à 100{NB}s⁻¹ : {cs(etaDoses(100, lambdaStatio(100, PARAMS.hase), doses) / 1000, 2)}{NB}Pa·s
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
          {H.joue
            ? <button type="button" onClick={() => H.setJoue(false)} style={styleBouton(true, "#475569")}><Pic n="pause" />Pause</button>
            : lance && !fini
              ? <button type="button" onClick={() => H.setJoue(true)} style={styleBouton(true, "#0369a1")}><Pic n="play" />Reprendre</button>
              : <button type="button" onClick={() => lacher(false)} style={styleBouton(true, "#0369a1")}>{lance ? "↻ Relâcher la bille" : "Lâcher la bille"}</button>}
          {agitable && !H.joue && (
            <button type="button" onClick={() => lacher(true)} style={styleBouton(false, "#0369a1")}>Agiter 30{NB}s puis lâcher</button>
          )}
        </div>
        <Mesure nom="Temps" valeur={enCours ? `${fmt(img.t, 1)} s` : "–"} />
        <Mesure nom="Vitesse de la bille" valeur={enCours ? `${cs(img.v * 1000, 2)} mm/s` : "–"} />
        <Mesure nom="Gradient autour de la bille" valeur={enCours ? `${cs(img.gamma, 2)} s⁻¹` : "–"} couleur={ORANGE} />
        <Mesure nom="Viscosité vue par la bille" valeur={enCours ? `${cs(img.eta / 1000, 2)} Pa·s` : "–"} couleur={ORANGE} />
        {avecReseau && <Mesure nom="Réseau du Thixol en place" valeur={enCours ? `${fmt(img.lambda * 100, 0)} %` : "–"} />}
        {agite && lance && <div style={{ fontSize: 13, color: KIT.txt2, marginTop: 4 }}>Gel remué 30{NB}s à la spatule (environ 200{NB}s⁻¹) juste avant de lâcher la bille.</div>}
        {fini && sim.tChute === null && <div style={{ fontSize: 13.5, color: ROUGE, marginTop: 4 }}>La bille n’a pas atteint le fond en 10 minutes.</div>}
      </div>
    );
  return (
    <>
      <div className={`ep-c${i}`} style={{ gridRow: 1, minWidth: 0 }}>
        <svg viewBox="0 0 190 395" width="100%" role="img" aria-label={`Éprouvette graduée de 0 à 10 cm contenant ${nomDe(id, dosesAtelier)} ; ${enCours ? `bille à ${fmt(img.z * 100, 1)} cm de la surface après ${fmt(img.t, 0)} s` : "bille prête à être lâchée"}`}
          style={{ display: "block", maxWidth: 230, margin: "0 auto" }}>
          <defs>
            <radialGradient id={`ep-acier${i}`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffffff" /><stop offset="0.4" stopColor="#cbd5e1" /><stop offset="1" stopColor="#475569" /></radialGradient>
          </defs>
          {svg}
        </svg>
      </div>
      <div className={`ep-info ep-c${i}`} style={{ minWidth: 0 }}>{html}</div>
    </>
  );
}

export function BancBille({ tubes, setTubes, choix = null, agitables = [], dosesAtelier, onEssai, pulse = false }) {
  const [vitesse, setVitesse] = useState(4);
  const setId = (k) => (v) => setTubes(tubes.map((x, j) => (j === k ? v : x)));
  return (
    <div style={{ ...styleBoite, marginTop: 10 }}>
      <div style={{ fontWeight: 700, marginBottom: 2 }}>Le test de la bille : la tenue en pot</div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 6 }}>Une bille d’acier de 2,0{NB}mm descend de 10{NB}cm dans chaque tube. Cercles en pointillés : sa position toutes les 5{NB}s (bille agrandie).</div>
      <style>{`.ep-grille{display:grid;grid-template-columns:1fr 1fr;gap:8px 10px}.ep-c0{grid-column:1}.ep-c1{grid-column:2}.ep-info.ep-c0,.ep-info.ep-c1{grid-row:2}
        @media (max-width:560px){.ep-info.ep-c0{grid-column:1/-1;grid-row:2}.ep-info.ep-c1{grid-column:1/-1;grid-row:3}}
        @media (prefers-reduced-motion: no-preference){ .ep-pulse{ animation: ep-p 1.6s ease-in-out infinite; transform-box: fill-box; transform-origin: center; } @keyframes ep-p { 0%,100%{transform:scale(1);opacity:.9} 50%{transform:scale(1.3);opacity:.35} } }`}</style>
      <div className="ep-grille">
        {tubes.map((id, k) => (
          <Tube key={k} i={k} id={id} setId={setId(k)} choix={choix} dosesAtelier={dosesAtelier} agitable={agitables.includes(k)}
            vitesse={vitesse} onEssai={onEssai ? (e) => onEssai(k, e) : null} pulse={pulse} />
        ))}
      </div>
      <div style={{ marginTop: 8 }}><SegVitesse valeur={vitesse} onChange={setVitesse} /></div>
    </div>
  );
}

// ============================================================================
// Banc du mur : traces du rouleau, applicateur de coulure, courbe η(t).
// ============================================================================

function panneauTraces(x, y, w, img, tAnim) {
  const hp = 150;
  const traces = img ? img.traces : 1;
  const pitch = 16;
  const n = Math.floor((w - 16) / pitch);
  const rouleauY = img && tAnim < 3 ? y + 32 + (hp - 30) * (tAnim / 3) : null;
  // coupe du film : sinusoïde dont l'amplitude suit les traces restantes
  const yc = y + hp + 72, amp = 9 * traces;
  let coupe = `M${x + 8},${yc + 16}`;
  for (let k = 0; k <= 80; k++) { const xx = x + 8 + (k / 80) * (w - 16); coupe += ` L${xx.toFixed(1)},${(yc - amp * Math.sin((xx - x) * 2 * Math.PI / pitch)).toFixed(1)}`; }
  coupe += ` L${x + w - 8},${yc + 16} Z`;
  return (
    <g>
      <text x={x} y={y + 16} fontSize="16" fontWeight="700" fill={KIT.txt}>Les traces du rouleau</text>
      <rect x={x} y={y + 24} width={w} height={hp} rx={10} fill="url(#ep-mur)" />
      <rect x={x + 8} y={y + 32} width={w - 16} height={hp - 16} rx={6} fill="#fffbeb" stroke="#d6d3d1" />
      {Array.from({ length: n }, (_, k) => (
        <rect key={k} x={x + 8 + k * pitch} y={y + 32} width={pitch / 2} height={hp - 16} fill="#78716c" opacity={0.42 * traces} />
      ))}
      {rouleauY !== null && (
        <g>
          <rect x={x + 2} y={rouleauY - 9} width={w - 4} height={18} rx={9} fill="#f8fafc" stroke="#475569" strokeWidth="1.5" />
          <line x1={x + w / 2} x2={x + w / 2} y1={rouleauY + 9} y2={rouleauY + 34} stroke="#475569" strokeWidth="3" />
        </g>
      )}
      <text x={x} y={y + hp + 46} fontSize="15" fill={KIT.txt2}>Le film vu en coupe :</text>
      <rect x={x + 8} y={yc + 16} width={w - 16} height={6} fill="#a8a29e" />
      <path d={coupe} fill="#fde68a" stroke={AMBRE} strokeWidth="1.2" />
      <text x={x + w / 2} y={yc + 44} textAnchor="middle" fontSize="15" fontWeight="700" fill={traces <= POT_MUR.tracesMax ? VERT : ROUGE}>
        {`traces restantes : ${fmt(traces * 100, 0)} %`}
      </text>
    </g>
  );
}

function panneauBandes(x, y, w, img) {
  const bh = 12, gap = 10, top = y + 34;
  const echelle = gap / POT_MUR.ecartBandes; // px par m de glissement
  const x0 = x + 62, x1 = x + w - 30;
  return (
    <g>
      <text x={x} y={y + 16} fontSize="16" fontWeight="700" fill={KIT.txt}>L’applicateur de coulure</text>
      <rect x={x + 54} y={y + 24} width={w - 54} height={POT_MUR.bandes.length * (bh + gap) + 26} rx={10} fill="url(#ep-mur)" />
      {POT_MUR.bandes.map((h, i) => {
        const yt = top + i * (bh + gap);
        const s = img ? img.glissements[i] : 0;
        const coule = s > POT_MUR.ecartBandes;
        const sp = Math.min(s * echelle, 2.4 * gap);
        let d = `M${x0},${yt} H${x1} V${yt + bh}`;
        const nf = 9, pasF = (x1 - x0) / nf;
        for (let k = nf; k > 0; k--) {
          const xa = x0 + k * pasF, xb = x0 + (k - 1) * pasF;
          const prof = sp * (0.65 + 0.35 * Math.sin(k * 1.7 + i));
          d += ` C${xa - pasF * 0.15},${yt + bh + prof} ${xb + pasF * 0.15},${yt + bh + prof} ${xb},${yt + bh}`;
        }
        d += " Z";
        return (
          <g key={h}>
            <text x={x + 48} y={yt + bh - 1} textAnchor="end" fontSize="14" fill={KIT.txt2}>{`${h} µm`}</text>
            <path d={d} fill="#fffbeb" stroke={coule ? ROUGE : "#a8a29e"} strokeWidth={coule ? 1.8 : 1} />
            <text x={x1 + 16} y={yt + bh - 1} textAnchor="middle" fontSize="15" fontWeight="800" fill={coule ? ROUGE : VERT}>{coule ? "✗" : "✓"}</text>
          </g>
        );
      })}
      <text x={x} y={top + POT_MUR.bandes.length * (bh + gap) + 34} fontSize="14" fill={KIT.txt2}>épaisseur humide</text>
    </g>
  );
}

function GrapheEta({ frames, t, autre }) {
  const W = 480, Hh = 240, ml = 74, mr = 16, mt = 14, mb = 54;
  const X = (s) => ml + (s / POT_MUR.dureeSuivi) * (W - ml - mr);
  const Y = (eta) => mt + (1 - (Math.log10(Math.max(0.1, Math.min(100, eta))) + 1) / 3) * (Hh - mt - mb);
  const chemin = (fs, tMax) => fs.filter((f) => f.t <= tMax + 1e-9).map((f, k) => `${k ? "L" : "M"}${X(f.t).toFixed(1)},${Y(f.eta / 1000).toFixed(1)}`).join(" ");
  const cur = imageA(frames, t);
  return (
    <svg viewBox={`0 0 ${W} ${Hh}`} width="100%" role="img" aria-label={`Viscosité de la peinture sur le mur au cours du temps ; à ${fmt(t, 0)} s : ${cs(cur.eta / 1000, 2)} Pa·s`} style={{ display: "block", maxWidth: 480, margin: "0 auto" }}>
      <rect x={ml} y={mt} width={W - ml - mr} height={Hh - mt - mb} fill="#f8fafc" stroke="#cbd5e1" />
      {[0.1, 1, 10, 100].map((v) => (
        <g key={v}>
          <line x1={ml} x2={W - mr} y1={Y(v)} y2={Y(v)} stroke="#e2e8f0" />
          <text x={ml - 8} y={Y(v) + 6} textAnchor="end" fontSize="18" fill="#475569">{String(v).replace(".", ",")}</text>
        </g>
      ))}
      {[0, 30, 60, 90, 120].map((s) => (
        <text key={s} x={X(s)} y={Hh - mb + 22} textAnchor="middle" fontSize="18" fill="#475569">{s}</text>
      ))}
      <text x={(ml + W - mr) / 2} y={Hh - 6} textAnchor="middle" fontSize="18" fill="#475569">temps sur le mur (s)</text>
      <text x={20} y={(mt + Hh - mb) / 2} textAnchor="middle" fontSize="18" fill="#475569" transform={`rotate(-90 20 ${(mt + Hh - mb) / 2})`}>η (Pa·s)</text>
      {autre && <path d={chemin(autre, POT_MUR.dureeSuivi)} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 4" />}
      <path d={chemin(frames, t)} fill="none" stroke="#0f172a" strokeWidth="2.6" />
      <circle cx={X(cur.t)} cy={Y(cur.eta / 1000)} r={5.5} fill={ORANGE} stroke="#fff" strokeWidth="1.5" />
    </svg>
  );
}

export function BancMur({ id, setId, choix, dosesAtelier, avecComparaison = false, instantane = false, setInstantane, onEssai, pulse = false }) {
  const doses = dosesDe(id, dosesAtelier);
  const [vitesse, setVitesse] = useState(4);
  const [lance, setLance] = useState(false);
  const [etroit, setEtroit] = useState(() => typeof window !== "undefined" && window.innerWidth < 640);
  useEffect(() => {
    const maj = () => setEtroit(window.innerWidth < 640);
    window.addEventListener("resize", maj);
    return () => window.removeEventListener("resize", maj);
  }, []);
  const sim = useMemo(() => simulerMur({ doses, instantane }), [doses, instantane]);
  const autre = useMemo(() => (avecComparaison ? simulerMur({ doses, instantane: !instantane }) : null), [doses, instantane, avecComparaison]);
  const H = useHorloge(POT_MUR.dureeSuivi, vitesse);
  // horloge réelle courte pour l'animation du rouleau (indépendante de la vitesse)
  const img = lance ? imageA(sim.frames, H.t) : null;
  const fini = lance && H.fin;
  const signale = useRef("");
  useEffect(() => {
    const cle = `${id}-${instantane}`;
    if (fini && onEssai && signale.current !== cle) { signale.current = cle; onEssai({ id, instantane, okCoulure: sim.okCoulure, okTendu: sim.okTendu }); }
  }, [fini, id, instantane, sim.okCoulure, sim.okTendu, onEssai]);
  const appliquer = () => { setLance(true); H.setT(0); H.setJoue(true); };
  const raz = () => { setLance(false); H.setJoue(false); H.setT(0); };
  const vb = etroit ? "0 0 360 516" : "0 0 660 300";
  const tenue = img ? Math.max(0, ...POT_MUR.bandes.filter((h, i) => img.glissements[i] <= POT_MUR.ecartBandes)) : null;
  return (
    <div style={{ ...styleBoite, marginTop: 10 }}>
      <div style={{ fontWeight: 700, marginBottom: 2 }}>Le mur : passage du rouleau, puis 2 minutes de repos</div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 6 }}>
        À gauche, la peinture recouvre des traces laissées par le rouleau. À droite, un applicateur a déposé des bandes de plus en plus épaisses : une bande qui glisse de plus de 1,5{NB}mm rejoint la suivante, elle coule.
      </div>
      {choix && choix.length > 1 ? (
        <label style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: KIT.txt2, marginBottom: 6 }}>
          Peinture appliquée
          <select value={id} onChange={(e) => { raz(); setId(e.target.value); }} style={{ display: "block", width: "100%", maxWidth: 520, minHeight: 42, marginTop: 4, fontSize: 14 }}>
            {choix.map((c) => <option key={c} value={c}>{nomDe(c, dosesAtelier)}</option>)}
          </select>
        </label>
      ) : (
        <div style={{ fontWeight: 800, color: couleurDe(doses), fontSize: 14.5, marginBottom: 6 }}>{nomDe(id, dosesAtelier)}</div>
      )}
      {setInstantane && (
        <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14, marginBottom: 6, cursor: "pointer" }}>
          <input type="checkbox" checked={instantane} onChange={(e) => { raz(); setInstantane(e.target.checked); }} style={{ width: 20, height: 20 }} />
          <span>Et si le réseau se reformait aussitôt ? (même rhéogramme η(γ̇), mais plus de thixotropie)</span>
        </label>
      )}
      <svg viewBox={vb} width="100%" role="img"
        aria-label={`Mur : traces du rouleau ${img ? `restantes à ${fmt(img.traces * 100, 0)} %` : "avant application"} ; applicateur de coulure ${tenue !== null ? `: la bande la plus épaisse qui tient fait ${tenue} µm` : ""}`}
        style={{ display: "block", maxWidth: etroit ? 420 : 640, margin: "0 auto" }}>
        <defs>
          <linearGradient id="ep-mur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e7e5e4" /><stop offset="1" stopColor="#d6d3d1" /></linearGradient>
        </defs>
        {etroit
          ? <>{panneauTraces(14, 6, 332, img, H.t)}{panneauBandes(14, 280, 332, img)}</>
          : <>{panneauTraces(10, 6, 300, img, H.t)}{panneauBandes(340, 6, 310, img)}</>}
      </svg>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", margin: "8px 0" }}>
        {H.joue
          ? <button type="button" onClick={() => H.setJoue(false)} style={styleBouton(true, "#475569")}><Pic n="pause" />Pause</button>
          : lance && !fini
            ? <button type="button" onClick={() => H.setJoue(true)} style={styleBouton(true, "#0369a1")}><Pic n="play" />Reprendre</button>
            : (
              <span style={{ position: "relative", display: "inline-block" }}>
                {pulse && !lance && <span className="ep-halo" aria-hidden="true" />}
                <button type="button" onClick={appliquer} style={styleBouton(true, "#0369a1")}>{lance ? "↻ Repasser le rouleau" : "Passer le rouleau"}</button>
              </span>
            )}
        <SegVitesse valeur={vitesse} onChange={setVitesse} />
      </div>
      <style>{`@media (prefers-reduced-motion: no-preference){ .ep-halo{ position:absolute; inset:-5px; border:2.5px solid ${ORANGE}; border-radius:12px; animation: ep-h 1.6s ease-in-out infinite; pointer-events:none } @keyframes ep-h { 0%,100%{opacity:.9} 50%{opacity:.2} } }`}</style>
      {lance && (
        <label style={{ display: "block", fontSize: 13.5, fontWeight: 700, color: KIT.txt2 }}>
          Instant : {fmt(H.t, 0)} s sur le mur
          <input type="range" min={0} max={POT_MUR.dureeSuivi} step={0.5} value={H.t} aria-label="Instant sur le mur"
            onChange={(e) => { H.setJoue(false); H.setT(Number(e.target.value)); }} style={{ width: "100%", minHeight: 32 }} />
        </label>
      )}
      {lance && (
        <div style={{ display: "grid", gap: 10, marginTop: 4, maxWidth: 520, marginLeft: "auto", marginRight: "auto" }}>
          <div>
            <GrapheEta frames={sim.frames} t={H.t} autre={autre ? autre.frames : null} />
            <div style={{ fontSize: 12.5, color: KIT.txt2, textAlign: "center" }}>
              Trait noir : viscosité de la peinture sur le mur (échelle logarithmique).
              {autre && (instantane ? " Tirets gris : la même peinture, thixotrope." : " Tirets gris : la même peinture si son réseau se reformait aussitôt.")}
            </div>
          </div>
          <div>
            <Mesure nom="Viscosité au passage du rouleau" valeur={`${cs(sim.etaAppli / 1000, 2)} Pa·s`} />
            <Mesure nom="Viscosité sur le mur" valeur={`${cs(img.eta / 1000, 2)} Pa·s`} couleur={ORANGE} />
            <Mesure nom="Traces restantes" valeur={`${fmt(img.traces * 100, 0)} %`} />
            <Mesure nom="Bande la plus épaisse qui tient" valeur={tenue ? `${tenue} µm` : "aucune"} />
            {fini && (
              <div style={{ marginTop: 6, display: "grid", gap: 4 }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: sim.okCoulure ? VERT : ROUGE }}>{sim.okCoulure ? "✓" : "✗"} Coulure : la bande de {POT_MUR.tenueVisee}{NB}µm doit tenir</div>
                <div style={{ fontWeight: 700, fontSize: 14, color: sim.okTendu ? VERT : ROUGE }}>{sim.okTendu ? "✓" : "✗"} Tendu : au plus {fmt(POT_MUR.tracesMax * 100, 0)} % des traces</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Schémas des cartes « À retenir » de la partie « Du pot au mur ».
export function FBille() {
  const fl = (id, c) => <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill={c} /></marker>;
  return (
    <svg viewBox="0 0 300 160" width="100%" role="img" aria-label="Une bille descend lentement dans un gel au repos : poids vers le bas, poussée d'Archimède et frottement visqueux vers le haut ; le gel autour de la bille est peu cisaillé, à bas gradient"
      style={{ display: "block", maxWidth: 320, margin: "0 auto" }}>
      <defs>{fl("fb-p", ROUGE)}{fl("fb-b", BLEU)}{fl("fb-v", VERT)}</defs>
      <path d="M20,12 V128 a32,16 0 0 0 64,0 V12" fill="#dbeafe" stroke="#64748b" strokeWidth="2" />
      <circle cx="52" cy="78" r="9" fill="#94a3b8" stroke="#334155" />
      <line x1="52" y1="89" x2="52" y2="128" stroke={ROUGE} strokeWidth="2.5" markerEnd="url(#fb-p)" />
      <line x1="44" y1="70" x2="44" y2="40" stroke={BLEU} strokeWidth="2.5" markerEnd="url(#fb-b)" />
      <line x1="60" y1="70" x2="60" y2="30" stroke={VERT} strokeWidth="2.5" markerEnd="url(#fb-v)" />
      <text x="104" y="32" fontSize="13.5" fill={VERT}>frottement visqueux</text>
      <text x="104" y="52" fontSize="13.5" fill={BLEU}>poussée d’Archimède</text>
      <text x="104" y="80" fontSize="13.5" fill={KIT.txt}>gel peu cisaillé :</text>
      <text x="104" y="97" fontSize="13.5" fontWeight="700" fill={ORANGE}>bas gradient</text>
      <text x="104" y="128" fontSize="13.5" fill={ROUGE}>poids</text>
      <line x1="96" y1="28" x2="66" y2="34" stroke={VERT} strokeWidth="1" />
      <line x1="96" y1="48" x2="50" y2="50" stroke={BLEU} strokeWidth="1" />
      <line x1="96" y1="124" x2="58" y2="118" stroke={ROUGE} strokeWidth="1" />
    </svg>
  );
}

export function FThixoMur() {
  // η(t) schématique : chute au rouleau, remontée lente au repos
  const pts = [];
  for (let k = 0; k <= 40; k++) { const t = k / 40; pts.push(`${(60 + t * 220).toFixed(1)},${(130 - 95 * (1 - Math.exp(-t * 3))).toFixed(1)}`); }
  return (
    <svg viewBox="0 0 300 170" width="100%" role="img" aria-label="Viscosité au cours du temps : élevée au repos, effondrée pendant l'agitation ou le rouleau, puis qui remonte lentement au repos : c'est la thixotropie"
      style={{ display: "block", maxWidth: 320, margin: "0 auto" }}>
      <line x1="30" y1="140" x2="290" y2="140" stroke="#475569" strokeWidth="1.5" />
      <line x1="30" y1="140" x2="30" y2="14" stroke="#475569" strokeWidth="1.5" />
      <text x="36" y="20" fontSize="13" fill="#475569">η</text>
      <text x="286" y="158" textAnchor="end" fontSize="13" fill="#475569">temps</text>
      <polyline points="30,36 48,36 48,130 60,130" fill="none" stroke="#0f172a" strokeWidth="2.5" />
      <polyline points={pts.join(" ")} fill="none" stroke="#0f172a" strokeWidth="2.5" />
      <rect x="44" y="44" width="10" height="92" fill={ORANGE} opacity="0.18" />
      <text x="49" y="158" textAnchor="middle" fontSize="12.5" fill={ORANGE}>agitation</text>
      <text x="74" y="128" fontSize="12.5" fill={VERT}>fluide : se tend</text>
      <text x="176" y="100" fontSize="12.5" fill={BLEU}>réseau reformé :</text>
      <text x="176" y="116" fontSize="12.5" fill={BLEU}>ne coule plus</text>
    </svg>
  );
}

export function FCompromisMur() {
  return (
    <svg viewBox="0 0 300 150" width="100%" role="img" aria-label="Plus la peinture reste fluide longtemps sur le mur, mieux elle se tend mais plus elle coule : il faut viser une fenêtre entre les deux"
      style={{ display: "block", maxWidth: 320, margin: "0 auto" }}>
      <defs>
        <linearGradient id="fc-g" x1="0" x2="1"><stop offset="0" stopColor="#fecaca" /><stop offset="0.35" stopColor="#dcfce7" /><stop offset="0.65" stopColor="#dcfce7" /><stop offset="1" stopColor="#fecaca" /></linearGradient>
        <marker id="fc-m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#475569" /></marker>
      </defs>
      <rect x="14" y="44" width="272" height="34" rx="8" fill="url(#fc-g)" stroke="#cbd5e1" />
      <line x1="20" y1="96" x2="280" y2="96" stroke="#475569" strokeWidth="1.5" markerEnd="url(#fc-m)" />
      <text x="150" y="116" textAnchor="middle" fontSize="13" fill={KIT.txt}>peinture fluide plus longtemps sur le mur</text>
      <text x="22" y="66" fontSize="13" fontWeight="700" fill={ROUGE}>traces</text>
      <text x="150" y="66" textAnchor="middle" fontSize="13" fontWeight="700" fill={VERT}>fenêtre</text>
      <text x="278" y="66" textAnchor="end" fontSize="13" fontWeight="700" fill={ROUGE}>coulure</text>
      <text x="150" y="30" textAnchor="middle" fontSize="13" fill={KIT.txt2}>se tendre et ne pas couler : un compromis</text>
      <text x="150" y="140" textAnchor="middle" fontSize="12.5" fill={KIT.txt2}>la coulure croît avec le carré de l’épaisseur</text>
    </svg>
  );
}

export function FPotMur() {
  const boite = (x, titre, l1, l2, couleur) => (
    <g>
      <rect x={x} y="70" width="92" height="66" rx="9" fill="#fff" stroke={couleur} strokeWidth="1.8" />
      <text x={x + 46} y="90" textAnchor="middle" fontSize="13" fontWeight="700" fill={couleur}>{titre}</text>
      <text x={x + 46} y="108" textAnchor="middle" fontSize="12.5" fill={KIT.txt}>{l1}</text>
      <text x={x + 46} y="125" textAnchor="middle" fontSize="12.5" fill={KIT.txt}>{l2}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 300 150" width="100%" role="img" aria-label="Pot : bas gradient, le réseau du HASE retient les charges ; rouleau : haut gradient, le HEUR garde le film garni ; mur : retour lent du réseau, la peinture se tend puis ne coule plus"
      style={{ display: "block", maxWidth: 320, margin: "0 auto" }}>
      {/* pot */}
      <path d="M30,18 h40 v38 a4,4 0 0 1 -4,4 h-32 a4,4 0 0 1 -4,-4 z" fill="#dbeafe" stroke="#64748b" strokeWidth="1.5" />
      <rect x="26" y="14" width="48" height="6" rx="2" fill="#94a3b8" />
      {/* rouleau */}
      <rect x="120" y="24" width="60" height="16" rx="8" fill="#fef3c7" stroke="#64748b" strokeWidth="1.5" />
      <path d="M150,40 v8 h-10 v12" fill="none" stroke="#64748b" strokeWidth="3" />
      {/* mur */}
      <rect x="226" y="12" width="52" height="50" rx="3" fill="#e7e5e4" stroke="#a8a29e" />
      <path d="M232,24 h40 v10 q-5,8 -10,0 q-5,8 -10,0 q-5,8 -10,0 q-5,8 -10,0 z" fill="#fffbeb" stroke="#a8a29e" />
      {boite(4, "Pot", "bas gradient", "réseau HASE", BLEU)}
      {boite(104, "Rouleau", "haut gradient", "HEUR : garni", AMBRE)}
      {boite(204, "Mur", "retour lent", "se tend, tient", VIOLET)}
    </svg>
  );
}

// ============================================================================
// Parcours 2 : « Du pot au mur ».
// ============================================================================

const SIM_A = simulerBille({ doses: PRODUITS_POT_MUR.gelA.doses });
const SIM_B = simulerBille({ doses: PRODUITS_POT_MUR.gelB.doses });
const SIM_AG = simulerBille({ doses: PRODUITS_POT_MUR.gelA.doses, lambda0: lambdaApresAgitation() });
const MUR_H = simulerMur({ doses: PRODUITS_POT_MUR.heur.doses });
const MUR_F = simulerMur({ doses: PRODUITS_POT_MUR.formulee.doses });
const MUR_FI = simulerMur({ doses: PRODUITS_POT_MUR.formulee.doses, instantane: true });
// Grain de carbonate de calcium (D = 10 µm) qui sédimente de 10 cm dans le gel B (η = 1,5 Pa·s), en jours.
const T_GRAIN = 0.10 / vitesseStokes(1.5, { d: 10e-6, rhoS: 2700 }) / 86400;
const T_A = cs(SIM_A.tChute, 2), T_B = cs(SIM_B.tChute, 2), T_AG = cs(SIM_AG.tChute, 2);

export function ParcoursPotMur({ guide, setGuide, fin, etroit }) {
  const [essais, setEssais] = useState({});
  const [murId, setMurId] = useState("formulee");
  const [instantane, setInstantane] = useState(false);
  const [ouvBille, setOuvBille] = useState(false);
  const noterBille = (k, e) => setEssais((x) => ({ ...x, [`${e.id}-${e.agite}`]: true }));
  const noterMur = (e) => setEssais((x) => ({ ...x, [`mur-${e.id}-${e.instantane}`]: true }));
  const e = Math.min(guide.etape, 11);

  const etapes = [
    {
      titre: "Deux gels, une même mesure",
      texte: <>Un viscosimètre mesure <strong>1,5{NB}Pa·s à 100{NB}s⁻¹</strong> pour les deux gels : le gel A contient 0,40{NB}% de Thixol 53 L (HASE), le gel B 0,60{NB}% de Coapur 3025 (HEUR). Pour un viscosimètre réglé sur ce seul gradient, ils sont identiques. Lâche une bille d’acier dans chaque tube et regarde-la descendre (lecture accélérée ×4 par défaut).</>,
      tache: { type: "action", ok: !!(essais["gelA-false"] && essais["gelB-false"]), consigne: "Faire tomber la bille jusqu’au fond dans les deux tubes." },
    },
    {
      titre: "Pourquoi une telle différence ?",
      texte: <>La bille met environ <strong>{T_A}{NB}s</strong> dans le gel A et <strong>{T_B}{NB}s</strong> dans le gel B. Regarde les mesures sous chaque tube.</>,
      tache: {
        type: "qcm", ordreFixe: true, bonne: 1,
        q: "Les deux gels ont la même viscosité à 100 s⁻¹. Pourquoi la bille est-elle bien plus lente dans le gel A ?",
        options: [
          "Le gel A est plus dense : la poussée d’Archimède y freine davantage la bille",
          "La bille cisaille peu le gel : c’est la viscosité à bas gradient qui compte",
          "Le viscosimètre se trompe : les deux gels n’ont pas la même viscosité à 100 s⁻¹",
          "Le gel B est rhéoépaississant : il devient plus fluide quand on ne le remue pas",
        ],
        indice: "Lis le gradient de vitesse autour de la bille sous chaque tube : est-il proche de 100 s⁻¹ ?",
        expl: "Autour de la bille, le gel n’est cisaillé qu’à environ 1 s⁻¹ (gel A) ou 10 s⁻¹ (gel B), loin des 100 s⁻¹ du viscosimètre. À si bas gradient, le réseau du Thixol est presque intact : le gel A est environ 7 fois plus visqueux que le gel B. Une mesure à un seul gradient ne suffit pas à décrire un épaississant.",
      },
    },
    {
      titre: "La loi de Stokes",
      retenirTitre: "Tenue en pot : la viscosité au repos",
      retenir: <>
        <FBille />
        {puces(<>Une charge ou un pigment qui sédimente cisaille très peu le milieu : c’est la <strong>viscosité à bas gradient</strong> qui le freine.</>,
          <>Deux épaississants peuvent avoir la même viscosité à 100{NB}s⁻¹ et une tenue en pot très différente : il faut <strong>mesurer à plusieurs gradients</strong>.</>)}
      </>,
      texte: <>
        Dans un pot de peinture, ce ne sont pas des billes d’acier qui tombent, mais des <strong>grains de charge</strong>. La loi de Stokes donne la vitesse limite v d’une sphère de diamètre D qui descend dans un fluide de viscosité η :
        <Formule><mi>v</mi><mo>=</mo><mfrac><mrow><mo>(</mo><msub><mi>ρ</mi><mi>s</mi></msub><mo>−</mo><msub><mi>ρ</mi><mi>f</mi></msub><mo>)</mo><mo>×</mo><msup><mi>D</mi><mn>2</mn></msup><mo>×</mo><mi>g</mi></mrow><mrow><mn>18</mn><mo>×</mo><mi>η</mi></mrow></mfrac></Formule>
        Un grain de carbonate de calcium (D = 10{NB}µm, ρ<sub>s</sub> = 2{NB}700{NB}kg/m³) descend dans le gel B, quasi newtonien : η = 1,5{NB}Pa·s, ρ<sub>f</sub> = 1{NB}000{NB}kg/m³ ; g = 9,8{NB}N/kg ; 1 jour = 86{NB}400{NB}s.
      </>,
      tache: {
        type: "num", q: "Durée de sa chute sur 10 cm, en jours", unite: "jours", vrai: T_GRAIN, tol: 0.05, cs: 2,
        affiche: (v) => cs(v, 2),
        indice: "Convertis D en mètres et calcule v en m/s ; la durée vaut t = frac(H|v) avec H = 0,10 m, puis convertis les secondes en jours.",
        calcul: () => [
          "Conversion : D = 10 µm = 1,0 × 10^(−5) m.",
          "v = frac((2 700 − 1 000) × (1,0 × 10^(−5))² × 9,8|18 × 1,5) = 6,2 × 10^(−8) m/s.",
          "t = frac(H|v) = frac(0,10|6,2 × 10^(−8)) = 1,6 × 10^(6) s.",
          `t = frac(1,6 × 10^(6)|86 400) ≈ ${cs(T_GRAIN, 2)} jours.`,
        ],
        pieges: [
          [T_GRAIN * 4, "Tu as pris le rayon : la formule utilise le diamètre D = 10 µm."],
          [T_GRAIN * 1700 / 2700, "Tu as oublié de retrancher ρ_f : la poussée d’Archimède allège le grain."],
          [T_GRAIN / 2, "Le dénominateur est 18 × η (et non 9 × η) quand on utilise le diamètre."],
          [T_GRAIN * 86400, "Ce résultat est en secondes : divise par 86 400 pour l’avoir en jours."],
        ],
        expl: `Environ ${cs(T_GRAIN, 2)} jours dans le gel B : un pot stocké quelques mois aurait un dépôt au fond. Au repos, le gel A a une viscosité d’environ 12 Pa·s : la même chute y prendrait environ ${cs(T_GRAIN * 8, 2)} jours.`,
      },
    },
    {
      titre: "Agiter avant de lâcher",
      texte: <>On remue le gel A pendant 30{NB}s à la spatule (environ 200{NB}s⁻¹), puis on lâche aussitôt la bille. Clique sur « Agiter 30{NB}s puis lâcher » sous le gel A et compare au premier essai ({T_A}{NB}s).</>,
      tache: { type: "action", ok: !!essais["gelA-true"], consigne: "Faire tomber la bille jusqu’au fond dans le gel A agité." },
    },
    {
      titre: "Un gel qui se souvient",
      texte: <>Dans le gel A agité, la bille arrive au fond en <strong>{T_AG}{NB}s</strong> environ au lieu de {T_A}{NB}s, et elle <strong>ralentit</strong> en descendant (les cercles se resserrent).</>,
      tache: {
        type: "qcm", ordreFixe: true, bonne: 2,
        q: "Pourquoi la bille tombe-t-elle si vite dans le gel A agité, puis ralentit-elle ?",
        options: [
          "L’agitation a chauffé le gel : sa viscosité a baissé pour de bon",
          "L’agitation a dissous le Thixol : le gel est redevenu de l’eau",
          "L’agitation a cassé le réseau, qui se reforme peu à peu au repos",
          "L’agitation a rendu le gel rhéoépaississant, comme l’amidon dans l’eau",
        ],
        indice: "Regarde la ligne « Réseau du Thixol en place » au début puis à la fin de la chute.",
        expl: "L’agitation casse les liaisons du réseau ; au repos, elles se reforment lentement (en une minute environ) : la viscosité remonte et la bille ralentit. Une viscosité qui dépend de ce que le produit a subi juste avant, et qui revient avec le temps : c’est la thixotropie.",
      },
    },
    {
      titre: "Au mur : le Coapur seul",
      retenirTitre: "La thixotropie : le réseau revient avec le temps",
      retenir: <>
        <FThixoMur />
        {puces(<>Agiter, ou passer le rouleau, <strong>casse le réseau</strong> du HASE : la viscosité s’effondre.</>,
          <>Au repos, le réseau <strong>se reforme lentement</strong> : la viscosité remonte peu à peu (en une minute environ pour notre Thixol).</>)}
      </>,
      texte: <>Passons au mur. On applique au rouleau une peinture épaissie au seul <strong>Coapur 3025 (1,5{NB}%)</strong>. Passe le rouleau et observe les 2 minutes qui suivent : les traces du rouleau (à gauche) et les bandes de l’applicateur de coulure (à droite).</>,
      tache: { type: "action", ok: !!essais["mur-heur-false"], consigne: "Passer le rouleau et attendre la fin des 2 minutes." },
    },
    {
      titre: "Pourquoi ça coule ?",
      texte: <>Avec le Coapur seul, il ne reste plus de traces, mais seule la bande de <strong>{MUR_H.tenue}{NB}µm</strong> tient : les autres coulent.</>,
      tache: {
        type: "qcm", ordreFixe: true, bonne: 0,
        q: "Pourquoi cette peinture coule-t-elle ?",
        options: [
          "Quasi newtonienne, elle reste fluide au repos : rien ne freine la coulure",
          "Elle est trop visqueuse : le film est trop lourd et glisse sous son poids",
          "La tension superficielle tire le film vers le bas et le fait couler",
          "Son réseau se casse au repos, comme le Thixol après agitation",
        ],
        indice: "Compare la viscosité au passage du rouleau et la viscosité sur le mur.",
        expl: `Le Coapur 3025 donne une viscosité presque constante (environ ${cs(MUR_H.etaAppli / 1000, 2)} Pa·s) : au repos, la peinture est aussi fluide qu’au rouleau. Les traces s’effacent, mais rien n’arrête la coulure : c’est le rôle d’un épaississant qui agit à bas gradient.`,
      },
    },
    {
      titre: "La peinture formulée",
      retenirTitre: "Coulure et tendu : un compromis",
      retenir: <>
        <FCompromisMur />
        {puces(<>Plus la peinture reste fluide longtemps sur le mur, mieux les <strong>traces s’effacent</strong>… et plus elle <strong>coule</strong>.</>,
          <>La coulure croît avec le carré de l’épaisseur : les bandes épaisses coulent les premières.</>)}
      </>,
      texte: <>Le formulateur combine <strong>0,80{NB}% de Thixol 53 L</strong> et <strong>1,0{NB}% de Coapur 3025</strong>. Passe le rouleau avec cette peinture et suis sa viscosité sur le graphique qui apparaît.</>,
      tache: { type: "action", ok: !!essais["mur-formulee-false"], consigne: "Passer le rouleau avec la peinture formulée et attendre la fin des 2 minutes." },
    },
    {
      titre: "Ce que montre la courbe",
      texte: <>Avec la peinture formulée, il ne reste que <strong>{fmt(MUR_F.traces * 100, 0)}{NB}%</strong> des traces et la bande de <strong>{MUR_F.tenue}{NB}µm</strong> tient.</>,
      tache: {
        type: "qcm", ordreFixe: true, bonne: 3,
        q: "Que montre la courbe de viscosité sur le mur ?",
        options: [
          "Sa viscosité reste constante : elle se comporte comme le Coapur employé seul",
          "Sa viscosité baisse au repos, ce qui efface les traces puis la fige",
          "Elle sèche dès le passage du rouleau : plus rien ne peut bouger",
          "Fluide après le rouleau, elle se tend, puis son réseau stoppe la coulure",
        ],
        indice: "Regarde la viscosité juste après le rouleau, puis au bout d’une minute.",
        expl: `Juste après le rouleau, le réseau du Thixol est cassé : la peinture est fluide (environ ${cs(MUR_F.etaAppli / 1000, 2)} Pa·s) et la tension superficielle efface les traces. Le réseau se reforme ensuite : la viscosité dépasse ${cs(MUR_F.frames[MUR_F.frames.length - 1].eta / 1000, 2)} Pa·s au bout de 2 minutes et la coulure s’arrête.`,
      },
    },
    {
      titre: "Et sans thixotropie ?",
      texte: <>Coche « Et si le réseau se reformait aussitôt ? » : la peinture garde exactement le même rhéogramme η(γ̇) en régime permanent, mais elle n’est plus thixotrope. Repasse le rouleau : les tirets gris rappellent la courbe de la vraie peinture.</>,
      tache: { type: "action", ok: !!essais["mur-formulee-true"], consigne: "Cocher la case, repasser le rouleau et attendre la fin des 2 minutes." },
    },
    {
      titre: "À quoi sert la thixotropie ?",
      texte: <>Sans thixotropie, la bande de {MUR_FI.tenue}{NB}µm tient, mais <strong>{fmt(MUR_FI.traces * 100, 0)}{NB}%</strong> des traces restent.</>,
      tache: {
        type: "qcm", ordreFixe: true, bonne: 1,
        q: "Qu’en conclure ?",
        options: [
          "La thixotropie ne sert à rien : seul compte le rhéogramme η(γ̇)",
          "Un retour lent du réseau laisse au film le temps de se tendre",
          "Une bonne peinture ne doit jamais s’épaissir une fois sur le mur",
          "Les traces viennent du rouleau : aucune formule ne peut les effacer",
        ],
        indice: "Les deux peintures ont le même rhéogramme : qu’est-ce qui change sur la courbe η(t) juste après le rouleau ?",
        expl: "Sans thixotropie, la viscosité remonte dès que le rouleau s’arrête : le film se fige avant de s’être tendu. Le retour lent du réseau du Thixol laisse quelques dizaines de secondes de fluidité : la peinture se tend, puis tient. Un rhéogramme en régime permanent ne montre pas cette différence : il faut un essai dans le temps, comme le test 3ITT.",
      },
    },
    {
      titre: "Le bilan",
      retenirTitre: "Du pot au mur : chaque étape a son gradient",
      retenir: <>
        <FPotMur />
        {puces(<><strong>Pot</strong> (bas gradient) : le réseau du Thixol 53 L (HASE) retient pigments et charges.</>,
          <><strong>Rouleau</strong> (haut gradient) : le Coapur 3025 (HEUR) garde de la viscosité, pour un film bien garni.</>,
          <><strong>Mur</strong> : un retour lent du réseau laisse la peinture se tendre, puis l’empêche de couler.</>)}
      </>,
      texte: <>Une viscosité mesurée à un seul gradient ne décrit pas une peinture : la bille, le rouleau et le mur sollicitent chacun un gradient et une durée différents. En exploration (volet « Tester : du pot au mur »), choisis « Ta peinture de l’atelier » pour essayer tes propres doses, du pot au mur.</>,
      tache: null,
    },
  ];

  const banc = e <= 4 ? (
    <BancBille tubes={["gelA", "gelB"]} setTubes={() => {}} agitables={e >= 3 ? [0] : []} onEssai={noterBille} pulse={e === 0} />
  ) : (
    <>
      <BancMur id={e < 7 ? "heur" : murId} setId={setMurId} choix={e < 7 ? ["heur"] : ["heur", "formulee"]}
        avecComparaison={e >= 9} instantane={e >= 9 ? instantane : false} setInstantane={e >= 9 ? setInstantane : undefined}
        onEssai={noterMur} pulse={e === 5 || e === 7} />
      <div style={{ marginTop: 10 }}>
        <Section titre="Revoir le test de la bille" ouvert={ouvBille} onBascule={() => setOuvBille((o) => !o)}>
          <BancBille tubes={["gelA", "gelB"]} setTubes={() => {}} agitables={[0]} />
        </Section>
      </div>
    </>
  );
  return (
    <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "flex-start" }}>
      <div style={{ flex: "2 1 420px", minWidth: 280, order: etroit ? 2 : 1 }}>{banc}</div>
      <div style={{ flex: "1 1 300px", minWidth: 280, display: "flex", flexDirection: "column", gap: 10, order: etroit ? 1 : 2 }}>
        <CarteParcours etapes={etapes} etat={guide} setEtat={setGuide} fin={fin} />
      </div>
    </div>
  );
}
export const NB_ETAPES_POT_MUR = 12;
