import { useState, useEffect } from "react";
import { API } from "../grapheurClasse";
import { versHtml, assainirDoc, docValide } from "./texteDoc";
import { resoudreImagesHtml } from "./texteImagesReseau";
import { normaliser, liste } from "./tableurClasseur";
import { calculerClasseur, cleFeuille, affichage, nomColonne, analyserAdresse } from "./tableurCalculs";

// Aperçu en lecture seule d'un document (sans l'ouvrir) : un Texte en page, un Tableur en grille (premières lignes et colonnes, valeurs calculées).
const LIGNES = 16, COLONNES = 8;
export default function ApercuDocument({ id, titre, outil }) {
  const [rep, setRep] = useState(undefined), [onglet, setOnglet] = useState(0), [html, setHtml] = useState(null);
  useEffect(() => {
    let vivant = true;
    Promise.resolve(API.lire(id)).then(async r => {
      // texte : HTML préparé ici, avec les liens des images rangées à part (sans eux, elles seraient blanches dans l'aperçu)
      if (r && r.etat && outil === 'texte') { const d = assainirDoc(r.etat); if (docValide(d)) { const h = await resoudreImagesHtml(versHtml(d, titre)); if (vivant) setHtml(h); } }
      if (vivant) setRep(r || null);
    }).catch(() => { if (vivant) setRep(null); });
    return () => { vivant = false; };
  }, [id, outil, titre]);
  if (rep === undefined) return <p className="xd-note" role="status">Chargement de l’aperçu…</p>;
  if (!rep || !rep.etat) return <p className="xd-note" role="alert">Aperçu indisponible pour ce document.</p>;
  if (outil === 'texte') {
    const doc = assainirDoc(rep.etat);
    if (!docValide(doc)) return <p className="xd-note">Ce document est vide.</p>;
    return <iframe title={`Aperçu de ${titre}`} sandbox="" srcDoc={html || versHtml(doc, titre)} className="xd-apercu-page" data-apercu-texte/>;
  }
  const cl = normaliser(rep.etat), onglets = liste(cl), cur = onglets[Math.min(onglet, onglets.length - 1)];
  const res = calculerClasseur(onglets.map(o => ({ nom: o.nom, c: o.c }))), r = res[cleFeuille(cur.nom)] || {};
  const bornes = Object.keys(cur.c || {}).map(analyserAdresse).filter(Boolean);   // on n'affiche que la zone utilisée, plus une marge
  const nl = Math.min(LIGNES, Math.max(6, ...bornes.map(a => a.l + 2))), nc = Math.min(COLONNES, Math.max(4, ...bornes.map(a => a.c + 2)));
  const vide = !Object.keys(cur.c || {}).length;
  return <div data-apercu-tableur>
    {onglets.length > 1 && <div className="xd-apercu-onglets" role="tablist">{onglets.map((o, i) => <button key={o.id} type="button" role="tab" aria-selected={o === cur} className={o === cur ? 'on' : ''} onClick={() => setOnglet(i)}>{o.nom}</button>)}</div>}
    {vide ? <p className="xd-note">Cet onglet est vide.</p> : <div className="xd-apercu-grille"><table>
      <thead><tr><th/>{Array.from({ length: nc }, (_, c) => <th key={c}>{nomColonne(c)}</th>)}</tr></thead>
      <tbody>{Array.from({ length: nl }, (_, l) => <tr key={l}><th>{l + 1}</th>{Array.from({ length: nc }, (_, c) => <td key={c}>{affichage(r[nomColonne(c) + (l + 1)], cl.cs)}</td>)}</tr>)}</tbody>
    </table></div>}
    <p className="xd-note">Aperçu de la zone utilisée (au plus {LIGNES} lignes et {COLONNES} colonnes) : ouvrez le document pour tout voir.</p>
  </div>;
}
