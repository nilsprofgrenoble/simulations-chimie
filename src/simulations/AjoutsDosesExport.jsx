// Encadré « Récupérer mes résultats » de la simulation Ajouts dosés (sim 399) : copie du tableau (Vet, E, ΔE, x, y),
// du graphique de la droite (image avec titre, équation et r²) et de l'équation, à coller dans un tableur ou un compte rendu.
import { useEffect, useRef, useState } from "react";
import { KIT, styleBouton, styleBoite } from "../commun";
import { copierFigure } from "../copieGraphique";
import { compacterSvg } from "../compteRendu";
import * as M from "./ajoutsDosesModele";

const nombre = (v, cs = 5) => (v == null || !Number.isFinite(v) ? "" : String(+v.toPrecision(cs)).replace(".", ","));

function tableauAjoutsTSV(an) {
  const tete = ["Vet (mL)", "E (mV)", "ΔE (mV)", "x (µg)", "y (mL)", "y de la droite (mL)"];
  const lignes = an.pts.map((q) => [nombre(q.Vet, 4), nombre(q.E, 5), nombre(q.dE, 4), nombre(q.x, 5), nombre(q.y, 5), nombre(an.a * q.x + an.b, 5)].join("\t"));
  return [tete.join("\t"), ...lignes].join("\n");
}
const equationAjouts = (an) => `y = ${M.nbs(an.a, 4)}·x + ${M.nbs(an.b, 4)}`;

export function ExportAjouts({ an, nom, refGraphe }) {
  const [msg, setMsg] = useState(""), [secours, setSecours] = useState("");
  const minuteur = useRef(null);
  useEffect(() => () => clearTimeout(minuteur.current), []);
  if (!an) return null;
  const montrer = (t) => { setMsg(t); clearTimeout(minuteur.current); minuteur.current = setTimeout(() => setMsg(""), 8000); };
  const eq = equationAjouts(an);
  const copierTexte = async (texte, ok) => {
    try { await navigator.clipboard.writeText(texte); setSecours(""); montrer(ok); }
    catch { setSecours(texte); montrer("Copie automatique impossible dans ce navigateur : sélectionne le texte ci-dessous puis Ctrl+C."); }
  };
  const copierGraphe = async () => {
    const svg = refGraphe && refGraphe.current && refGraphe.current.querySelector("svg");
    if (!svg) { montrer("Graphique introuvable : affiche la droite des ajouts puis recommence."); return; }
    const ns = "http://www.w3.org/2000/svg", cl = svg.cloneNode(true);
    const [, , w, h] = (cl.getAttribute("viewBox") || "0 0 480 300").split(/\s+/).map(Number);
    const h2 = h + 10 + 4 * 22;
    cl.setAttribute("viewBox", `0 0 ${w} ${h2}`); cl.setAttribute("width", String(w)); cl.setAttribute("height", String(h2));
    cl.removeAttribute("style"); cl.setAttribute("font-family", "Arial, Helvetica, sans-serif");
    const fond = document.createElementNS(ns, "rect");
    [["x", 0], ["y", 0], ["width", w], ["height", h2], ["fill", "#fff"]].forEach(([k, v]) => fond.setAttribute(k, String(v)));
    cl.insertBefore(fond, cl.firstChild);
    let y = h + 22;
    const ligne = (t, gras, coul = "#0f172a") => {
      const e = document.createElementNS(ns, "text");
      [["x", 16], ["y", y], ["font-size", 15], ["fill", coul]].forEach(([k, v]) => e.setAttribute(k, String(v)));
      if (gras) e.setAttribute("font-weight", "700");
      e.textContent = t; cl.appendChild(e); y += 22;
    };
    ligne(`Droite des ajouts dosés – ${nom}`, true);
    ligne(`Régression : ${eq}   (r² = ${M.nbf(an.r2, 5)})`, true, "#c2410c");
    ligne(`Pente a = ${M.nbs(an.a, 4)} mL/µg · ordonnée à l’origine b = ${M.nbs(an.b, 4)} mL`, false, "#475569");
    ligne("x en µg, y en mL", false, "#475569");
    const ok = await copierFigure({ k: "img", svg: compacterSvg(new XMLSerializer().serializeToString(cl)) }, `Droite des ajouts dosés – ${nom}`);
    montrer(ok ? "Graphique copié (avec l’équation et r²). Colle-le (Ctrl+V) dans ton compte rendu, Word, LibreOffice ou Google Docs." : "Copie impossible dans ce navigateur : fais une capture d’écran du graphique.");
  };
  return (
    <div style={{ ...styleBoite, marginTop: 10 }} data-export-ajouts>
      <div style={{ fontWeight: 700, marginBottom: 2 }}>Récupérer mes résultats</div>
      <div style={{ fontSize: 13.5, color: KIT.txt2, marginBottom: 6, lineHeight: 1.5 }}>Copie, puis colle (Ctrl+V) dans ton tableur (celui du site, Excel, LibreOffice) ou dans ton compte rendu.</div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <button type="button" style={styleBouton(false, "#0f766e")} onClick={() => copierTexte(tableauAjoutsTSV(an), `Tableau copié : ${an.pts.length} lignes (Vet, E, ΔE, x, y, y de la droite). Colle-le dans la cellule A1 de ton tableur.`)}>Copier le tableau de valeurs</button>
        <button type="button" style={styleBouton(false, "#0f766e")} onClick={copierGraphe}>Copier le graphique</button>
        <button type="button" style={styleBouton(false, "#15803d")} onClick={() => copierTexte(`${eq}  (x en µg, y en mL ; r² = ${M.nbf(an.r2, 5)})`, "Équation copiée.")}>Copier l’équation de la droite</button>
      </div>
      {msg && <div role="status" style={{ marginTop: 6, fontSize: 14, fontWeight: 700, color: "#166534" }}>{msg}</div>}
      {secours && <textarea readOnly value={secours} rows={6} aria-label="Texte à copier à la main" onFocus={(e) => e.target.select()} style={{ width: "100%", boxSizing: "border-box", marginTop: 6, fontFamily: "ui-monospace, monospace", fontSize: 13, borderRadius: 8, border: `1px solid ${KIT.bord}`, padding: 6 }} />}
    </div>
  );
}
