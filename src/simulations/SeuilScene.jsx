// Banc « pousser ou faire tourner » (simulation des rhéogrammes) : une plaque tirée sur un fluide, et la courbe d'écoulement qui se remplit.
// Modèle pur : seuilModele.js. Le point de la courbe suit le réglage ; la trace montre tous les états déjà explorés.
import { useEffect, useRef, useState } from "react";
import { KIT, stylePetitBouton, fmt } from "../commun";
import { Pic } from "../Pictos";
import { Graphe, Legende } from "./RheoCourbesGraphes";
import { Fl, TV, ROUGE, BLEU, VERT, NOIR, GRIS } from "./Travail";
import { tauHB } from "./rheoCourbesModele";
import { BANC, gammaSous, gammaMax, G_MES, T_MES, MODELES, AJUSTEMENTS } from "./seuilModele";
import { useEtroit, coordSvg } from "./exploAnim";

const NB = " ";
const sig2 = (x) => String(+x.toPrecision(2)).replace(".", ",");
const reduit = () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Déplacement de la plaque (en px) : avance à la vitesse visuelle demandée ; 0 = au repos.
function useGlissement(vit) {
  const [x, setX] = useState(0);
  const v = useRef(vit);
  useEffect(() => { v.current = vit; }, [vit]);
  const actif = vit > 0 && !reduit();
  useEffect(() => {
    if (!actif) return undefined;
    let id, avant = null;
    const pas = (ts) => {
      if (avant != null) { const dt = Math.min(0.05, (ts - avant) / 1000); setX((q) => (q + v.current * dt) % 4800); }
      avant = ts; id = requestAnimationFrame(pas);
    };
    id = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(id);
  }, [actif]);
  return x;
}

const HAUT = 92, BAS = 204, X0 = 44, L = 372;

// Scène : plaque mobile (haut), fluide, plaque fixe. La flèche rouge est la contrainte : on peut la tirer avec le doigt.
function Scene({ p, tau, g, mode, poussee, etroit }) {
  const svg = useRef(null);
  const gm = gammaMax(p);
  const vit = g > 0 ? 14 + 120 * Math.sqrt(Math.min(1, g / gm)) : 0;
  const dx = useGlissement(vit);
  // Sous le seuil, le produit se déforme un peu (comme un solide mou) puis s'arrête.
  const penche = g > 0 ? 26 : 22 * (p.tau0 ? tau / p.tau0 : 0);
  const fl = 20 + 150 * Math.min(1, tau / p.tauMax);
  const bouge = (ev) => {
    if (!poussee || !svg.current) return;
    const { X } = coordSvg(svg.current, ev);
    poussee(Math.round(Math.max(0, Math.min(1, (X - 240 - 20) / 150)) * p.tauMax));
  };
  const coule = g > 0;
  const F = etroit ? 19 : 16;
  return (
    <svg ref={svg} viewBox="0 0 460 250" role="img" className="seuil-scene"
      aria-label={`Plaque tirée sur une couche de ${p.nom.toLowerCase()} posée sur une plaque fixe. Contrainte ${fmt(tau, 0)} pascals, gradient de vitesse ${g > 0 ? sig2(g) : "nul"} par seconde : ${coule ? "le produit coule" : "le produit ne coule pas"}.`}
      style={{ width: "100%", maxWidth: 480, display: "block", margin: "0 auto", background: "#f8fafc", borderRadius: 12, userSelect: "none" }}>
      {/* plaque fixe */}
      <rect x={X0 - 12} y={BAS} width={L + 24} height="14" fill="#94a3b8" stroke="#475569" />
      {Array.from({ length: 17 }, (_, i) => <line key={i} x1={X0 - 8 + i * 24} y1={BAS + 26} x2={X0 + 2 + i * 24} y2={BAS + 14} stroke="#64748b" strokeWidth="1.4" />)}
      {/* fluide */}
      <rect x={X0} y={HAUT} width={L} height={BAS - HAUT} fill={p.fond} opacity="0.55" />
      {/* repères de fluide : chaque couche avance d'autant plus vite qu'elle est haute */}
      {[0.14, 0.36, 0.58, 0.8, 0.97].map((h, k) => Array.from({ length: 6 }, (_, i) => {
        const x = X0 + ((i * 62 + 14 + dx * h) % L);
        return <circle key={`${k}-${i}`} cx={x} cy={BAS - h * (BAS - HAUT) + 1} r="4" fill={p.couleur} opacity="0.75" />;
      }))}
      {/* trait de colorant : vertical au repos, il penche quand le fluide est cisaillé */}
      <line x1={X0 + 150} y1={BAS} x2={X0 + 150 + penche * 2} y2={HAUT} stroke={NOIR} strokeWidth="3.5" strokeLinecap="round" />
      {coule && [0.33, 0.66, 1].map((h) => <Fl key={h} x1={X0 + 252} y1={BAS - h * (BAS - HAUT) + 6} x2={X0 + 252 + h * (18 + vit * 0.55)} y2={BAS - h * (BAS - HAUT) + 6} c={BLEU} w={2.6} />)}
      {/* plaque mobile */}
      <rect x={X0 - 6} y={HAUT - 16} width={L + 12} height="16" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={X0 + ((i * 42 + dx) % L)} y1={HAUT - 13} x2={X0 + ((i * 42 + dx) % L)} y2={HAUT - 3} stroke="#64748b" strokeWidth="2" />)}
      {/* force tangentielle */}
      {tau > 0 && <Fl x1={240} y1={52} x2={240 + fl} y2={52} c={ROUGE} w={5} />}
      <TV x={222} y={59} c={ROUGE} s={22} halo>F</TV>
      {poussee && (
        <g role="slider" tabIndex={0} className="seuil-poignee" aria-label="Contrainte appliquée" aria-valuemin={0} aria-valuemax={p.tauMax} aria-valuenow={tau} aria-valuetext={`${tau} pascals`}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); bouge(e); }} onPointerMove={(e) => { if (e.buttons) bouge(e); }}
          onKeyDown={(e) => { const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 5 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -5 : 0; if (d) { e.preventDefault(); poussee(Math.max(0, Math.min(p.tauMax, tau + d))); } }}
          style={{ cursor: "grab", touchAction: "none" }}>
          <circle cx={240 + fl} cy={52} r="28" fill="transparent" />
          <circle cx={240 + fl} cy={52} r="13" fill="#fff" stroke={ROUGE} strokeWidth="4" />
        </g>
      )}
      <text x="54" y="26" fontSize={F + 2} fontWeight="800" fill={NOIR}>{p.nom}</text>
      <text x="446" y="26" fontSize={F} fontWeight="800" textAnchor="end" fill={ROUGE}>τ = {fmt(tau, 0)} Pa</text>
      <rect x="54" y="36" width={coule ? 112 : 126} height="28" rx="14" fill={coule ? "#dcfce7" : "#fee2e2"} stroke={coule ? VERT : ROUGE} strokeWidth="1.5" />
      <text x={coule ? 110 : 117} y="55" fontSize={F - 1} fontWeight="800" textAnchor="middle" fill={coule ? "#166534" : "#991b1b"}>{coule ? "il coule" : "au repos"}</text>
      <text x="446" y="244" fontSize={F} fontWeight="800" textAnchor="end" fill={coule ? "#166534" : "#991b1b"}>γ̇ = {g > 0 ? (g >= 100 ? fmt(g, 0) : sig2(g)) : "0"} s⁻¹</text>
      <text x="14" y="244" fontSize={etroit ? 16 : 14} fill={GRIS}>{mode === "gamma" ? "Lamy RM 100+ : impose γ̇, mesure τ" : "plaque fixe"}</text>
    </svg>
  );
}

/**
 * Banc complet : choix du produit, scène, réglage (τ ou γ̇), courbe d'écoulement.
 * etat : { id, tau, gam, max (plus grand τ essayé), min } ; maj(partiel) le modifie.
 */
export function Banc({ etat, maj, produits = ["dentifrice"], mode = "tau", courbe = true, reglage = true, duo = false }) {
  const ref = useRef(null);
  const etroit = useEtroit(ref, 520);
  const serre = useEtroit(ref, 720), deuxColonnes = duo && !serre;
  const id = produits.includes(etat.id) ? etat.id : produits[0];
  const p = BANC[id];
  const gm = gammaMax(p);
  const gMin = 1, gMaxV = Math.max(gMin + 1, Math.floor(gm * 10) / 10);
  const gam = Math.min(gMaxV, Math.max(gMin, etat.gam || 3));
  const tau = mode === "gamma" ? Math.round(tauHB(gam, p)) : Math.min(p.tauMax, etat.tau || 0);
  const g = mode === "gamma" ? gam : gammaSous(tau, p);
  const vu = Math.max(tau, etat.max?.[id] || 0);
  const pousser = (v) => maj((e) => ({ ...e, id, tau: v, max: { ...e.max, [id]: Math.max(v, e.max?.[id] || 0) } }));

  // Courbe : états au repos (axe vertical, rouge) puis états d'écoulement, jusqu'à ce qui a déjà été essayé.
  const series = [], reperes = [{ x: g, y: tau, c: p.couleur }];
  if (mode === "tau") {
    const repos = Math.min(vu, p.tau0);
    if (repos > 0) series.push({ pts: [[0, 0], [0, repos]], c: ROUGE, ep: 7 });
    const gv = gammaSous(vu, p);
    if (gv > 0) series.push({ pts: Array.from({ length: 61 }, (_, i) => { const x = (gv * i * i) / 3600; return [x, tauHB(x, p)]; }), c: p.couleur, ep: 3.2 });
    if (!series.length) series.push({ pts: [[0, 0], [0, 0]], c: p.couleur });
  } else {
    series.push({ pts: Array.from({ length: 61 }, (_, i) => { const x = gMin + ((gMaxV - gMin) * i) / 60; return [x, tauHB(x, p)]; }), c: p.couleur, ep: 3.2 });
  }
  return (
    <div ref={ref} style={deuxColonnes ? { display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 16, alignItems: "start" } : undefined}>
      <div>
      {produits.length > 1 && (
        <label style={{ display: "block", fontSize: 14, fontWeight: 700, color: KIT.txt2, marginBottom: 6 }}>
          Produit sur la plaque
          <select value={id} onChange={(e) => maj((q) => ({ ...q, id: e.target.value, tau: 0 }))} aria-label="Produit sur la plaque"
            style={{ display: "block", width: "100%", minHeight: 42, fontSize: 16, padding: "6px 8px", borderRadius: 10, border: `1px solid ${KIT.bord}`, marginTop: 2 }}>
            {produits.map((k) => <option key={k} value={k}>{BANC[k].nom}</option>)}
          </select>
        </label>
      )}
      <Scene p={p} tau={tau} g={g} mode={mode} etroit={etroit} poussee={mode === "tau" && reglage ? pousser : null} />
      {reglage && (mode === "tau" ? (
        <label style={{ display: "block", fontSize: 15, fontWeight: 700, color: KIT.txt2, marginTop: 8 }}>
          J’impose la contrainte : τ = <span style={{ color: ROUGE }}>{fmt(tau, 0)}{NB}Pa</span>
          <input type="range" min={0} max={p.tauMax} step={p.tauMax > 100 ? 5 : 1} value={tau} onChange={(e) => pousser(parseInt(e.target.value, 10))} aria-label="Contrainte imposée"
            style={{ width: "100%", display: "block", minHeight: 40, accentColor: ROUGE }} />
        </label>
      ) : (
        <label style={{ display: "block", fontSize: 15, fontWeight: 700, color: KIT.txt2, marginTop: 8 }}>
          J’impose le gradient : γ̇ = <span style={{ color: BLEU }}>{sig2(gam)}{NB}s⁻¹</span>
          <input type="range" min={gMin} max={gMaxV} step={(gMaxV - gMin) / 100} value={gam} onChange={(e) => maj((q) => ({ ...q, id, gam: parseFloat(e.target.value) }))} aria-label="Gradient de vitesse imposé"
            style={{ width: "100%", display: "block", minHeight: 40, accentColor: BLEU }} />
        </label>
      ))}
      </div>
      {courbe && (
        <div style={{ marginTop: 6 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: KIT.txt, paddingLeft: 44, minHeight: 34 }}>Courbe d’écoulement : τ en fonction de γ̇</div>
          <Graphe aria={`Courbe d'écoulement du produit ${p.nom} : point actuel, gradient ${sig2(g)} par seconde, contrainte ${fmt(tau, 0)} pascals`} series={series} reperes={reperes}
            x0={0} x1={mode === "gamma" ? gMaxV : +(gm * 1.05).toPrecision(2)} y0={0} y1={p.tauMax} xTitre="γ̇ (s⁻¹)" yTitre="τ (Pa)"
            grise={mode === "gamma" ? gMin : null} />
          {mode === "tau" && p.tau0 > 0 && vu > 0 && <Legende items={[{ c: ROUGE, nom: "au repos (γ̇ = 0)" }, ...(vu > p.tau0 ? [{ c: p.couleur, nom: "il coule" }] : [])]} />}
          {mode === "gamma" && <div style={{ fontSize: 13.5, color: KIT.txt2, textAlign: "center" }}>Zone grise : sous 1{NB}s⁻¹, le Lamy RM 100+ ne mesure rien.</div>}
        </div>
      )}
    </div>
  );
}

// Les points « du viscosimètre » et les modèles qui les prolongent jusqu'à γ̇ = 0 : chacun donne son seuil.
export function ComparaisonModeles({ choix, setChoix, valeurs = true }) {
  const actifs = MODELES.filter((m) => choix.includes(m.id));
  const series = [{ pts: G_MES.map((x, i) => [x, T_MES[i]]), c: "#0e7490", pointsSeuls: true, marq: true }];
  actifs.forEach((m) => {
    const a = AJUSTEMENTS[m.id];
    series.push({ pts: Array.from({ length: 81 }, (_, i) => { const x = (8.5 * i * i) / 6400; return [x, a.f(x)]; }), c: m.c, ep: 2.4 });
  });
  const basculer = (id) => setChoix(choix.includes(id) ? choix.filter((x) => x !== id) : [...choix, id]);
  return (
    <div>
      <div style={{ fontWeight: 700, fontSize: 14, color: KIT.txt, paddingLeft: 44, minHeight: 34 }}>Dentifrice au Lamy RM 100+ (simulé) : de 1 à 8 s⁻¹</div>
      <Graphe aria="Points mesurés d'un dentifrice entre 1 et 8 secondes puissance moins un, et modèles prolongés jusqu'à un gradient nul" series={series}
        x0={0} x1={8.5} y0={0} y1={350} xTitre="γ̇ (s⁻¹)" yTitre="τ (Pa)" grise={1} reperes={[]} />
      <div role="group" aria-label="Modèles affichés" style={{ display: "grid", gap: 6, gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", marginTop: 8 }}>
        {MODELES.map((m) => {
          const a = AJUSTEMENTS[m.id], actif = choix.includes(m.id);
          return (
            <button key={m.id} type="button" aria-pressed={actif} onClick={() => basculer(m.id)} style={{ ...stylePetitBouton(false, m.c), minHeight: 52, textAlign: "left", borderWidth: 2, borderColor: actif ? m.c : KIT.bord }}>
              <span style={{ display: "block", color: m.c, fontWeight: 800 }}>{actif && <Pic n="ok" />}{m.nom}</span>
              <span style={{ display: "block", color: KIT.txt, fontWeight: 400, fontSize: 13 }}>{!actif ? "toucher pour afficher" : valeurs ? <>seuil lu : <strong>{fmt(a.seuil, 0)}{NB}Pa</strong></> : "affiché"}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Schéma simple pour le calcul de τ et γ̇ : plaque de surface S tirée par F, vitesse v, épaisseur e.
export function FPlaqueDonnees({ quoi }) {
  return (
    <svg viewBox="0 0 320 190" role="img" aria-label={quoi === "tau" ? "Plaque de surface S égale à 0,020 mètre carré tirée par une force F de 4,0 newtons sur un fluide" : "Plaque qui avance à la vitesse v égale à 4,0 millimètres par seconde sur une couche de fluide d'épaisseur e égale à 2,0 millimètres"}
      style={{ width: "100%", maxWidth: 420, display: "block", margin: "0 auto", background: "#fff", borderRadius: 10 }}>
      <rect x="60" y="140" width="220" height="14" fill="#94a3b8" stroke="#475569" />
      <rect x="60" y="66" width="220" height="74" fill="#fcd34d" opacity="0.45" />
      <rect x="60" y="50" width="220" height="16" rx="3" fill="#cbd5e1" stroke="#475569" />
      {quoi === "tau" ? (
        <>
          <Fl x1={180} y1={28} x2={276} y2={28} c={ROUGE} w={4} />
          <TV x={152} y={36} c={ROUGE} s={20} halo>F</TV>
          <text x="12" y="36" fontSize="16" fontWeight="800" fill={ROUGE}>F = 4,0 N</text>
          <text x="170" y="108" fontSize="16" fontWeight="800" textAnchor="middle" fill={NOIR}>surface de la plaque</text>
          <text x="170" y="130" fontSize="16" fontWeight="800" textAnchor="middle" fill={NOIR}>S = 0,020 m²</text>
        </>
      ) : (
        <>
          <Fl x1={180} y1={28} x2={276} y2={28} c={VERT} w={4} />
          <TV x={152} y={36} c={VERT} s={20} halo>v</TV>
          <text x="12" y="36" fontSize="16" fontWeight="800" fill={VERT}>v = 4,0 mm/s</text>
          {[0.25, 0.5, 0.75, 1].map((h) => <Fl key={h} x1={90} y1={140 - h * 74 + 6} x2={90 + h * 100} y2={140 - h * 74 + 6} c={BLEU} w={2.4} />)}
          <line x1="44" y1="66" x2="44" y2="140" stroke={NOIR} strokeWidth="1.8" />
          <path d="M39 74 L44 66 L49 74 M39 132 L44 140 L49 132" fill="none" stroke={NOIR} strokeWidth="1.8" />
          <text x="34" y="108" fontSize="16" fontWeight="800" textAnchor="end" fill={NOIR}>e</text>
          <text x="224" y="112" fontSize="16" fontWeight="800" fill={NOIR}>e = 2,0 mm</text>
        </>
      )}
      <text x="170" y="178" fontSize="14" textAnchor="middle" fill={GRIS}>plaque fixe</text>
    </svg>
  );
}

// Cartes « À retenir » du parcours 1
const Carte = ({ aria, vb, children }) => <svg viewBox={vb} role="img" aria-label={aria} style={{ width: "100%", maxWidth: 320, display: "block", margin: "6px auto", background: "#fff", borderRadius: 10 }}>{children}</svg>;
export function FSeuilImpose() {
  return (
    <Carte aria="Courbe d'écoulement d'un fluide à seuil : un segment sur l'axe vertical, de zéro à tau zéro, correspond au repos ; au-delà, le fluide coule" vb="0 0 300 200">
      <polyline points="50,16 50,168 288,168" fill="none" stroke={NOIR} strokeWidth="1.6" />
      <line x1="50" y1="168" x2="50" y2="92" stroke={ROUGE} strokeWidth="8" />
      <path d="M50 92 C 90 62, 180 44, 280 34" fill="none" stroke="#0e7490" strokeWidth="3.2" />
      <text x="34" y="97" fontSize="15" fontWeight="800" textAnchor="end" fill={NOIR}>τ₀</text>
      <text x="62" y="134" fontSize="14" fontWeight="800" fill={ROUGE}>au repos : γ̇ = 0</text>
      <text x="126" y="90" fontSize="14" fontWeight="800" fill="#0e7490">il coule</text>
      <text x="24" y="24" fontSize="14" fill={GRIS}>τ</text>
      <text x="270" y="188" fontSize="14" fill={GRIS}>γ̇</text>
    </Carte>
  );
}
export function FExtrapole() {
  return (
    <Carte aria="Des points mesurés loin de l'axe vertical, et deux modèles qui les prolongent différemment : ils donnent deux seuils différents" vb="0 0 300 200">
      <rect x="50" y="16" width="52" height="152" fill="#e2e8f0" />
      <polyline points="50,16 50,168 288,168" fill="none" stroke={NOIR} strokeWidth="1.6" />
      <path d="M50 122 C 80 96, 150 64, 282 36" fill="none" stroke="#7c3aed" strokeWidth="2.8" />
      <path d="M50 94 L 120 76 C 170 64, 230 48, 282 36" fill="none" stroke="#ea580c" strokeWidth="2.8" />
      {[[112, 78], [142, 68], [172, 60], [202, 53], [232, 46], [262, 40]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#0e7490" />)}
      <circle cx="50" cy="122" r="5" fill="#7c3aed" /><circle cx="50" cy="94" r="5" fill="#ea580c" />
      <text x="60" y="160" fontSize="13.5" fill={NOIR}>rien</text>
      <text x="120" y="112" fontSize="14" fontWeight="800" fill={NOIR}>deux modèles,</text>
      <text x="120" y="132" fontSize="14" fontWeight="800" fill={NOIR}>deux seuils</text>
      <text x="24" y="24" fontSize="14" fill={GRIS}>τ</text>
      <text x="270" y="188" fontSize="14" fill={GRIS}>γ̇</text>
    </Carte>
  );
}
