import { useState, useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { rpcPublic } from "../serveur";
import "./APropos.css";

// ═══════════════════════════════════════════════════════════════════════════
//  PAGE 110 — LES ÉTABLISSEMENTS (ouverte à tous, même sans compte ; adresse propre /sim/110-…/)
//  Carte des établissements dont des élèves utilisent le site cette année : NOM ET COMMUNE SEULEMENT (aucun chiffre, aucune classe, aucun élève).
//  Données : supabase/84-carte-etablissements.sql (fonction etablissements_carte). Fond de carte : OpenStreetMap (mention obligatoire).
// ═══════════════════════════════════════════════════════════════════════════
export function SimulationCarteEtablissements() {
  const [liste, setListe] = useState(null), [erreur, setErreur] = useState(false);
  const zone = useRef(null);
  useEffect(() => {
    let vivant = true;
    rpcPublic('etablissements_carte').then(r => { if (vivant) setListe(Array.isArray(r) ? r : []); }).catch(() => { if (vivant) setErreur(true); });
    return () => { vivant = false; };
  }, []);
  useEffect(() => {
    if (!liste || !liste.length || !zone.current) return undefined;
    const carte = L.map(zone.current, { scrollWheelZoom: false, worldCopyJump: true });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">contributeurs OpenStreetMap</a>' }).addTo(carte);
    const points = liste.map(e => L.circleMarker([e.latitude, e.longitude], { radius: 9, color: '#0b4f94', weight: 2, fillColor: '#f5a31a', fillOpacity: 0.9 })
      .bindPopup(`<b>${e.nom.replace(/[<>&]/g, '')}</b><br>${e.commune.replace(/[<>&]/g, '')}`).addTo(carte));
    carte.fitBounds(L.featureGroup(points).getBounds().pad(0.3), { maxZoom: 9 });
    return () => { carte.remove(); };
  }, [liste]);
  return (
    <main className="ap" style={{ maxWidth: 960, padding: '8px 0 24px' }}>
      <p style={{ fontSize: 16, lineHeight: 1.6, color: '#3d4d63' }}>
        Des élèves de ces établissements ont travaillé sur le site depuis la rentrée. La carte ne montre que le nom et la commune de l’établissement : jamais une classe, un enseignant ou un élève.
      </p>
      {erreur && <p role="alert" style={{ color: '#9a3412' }}>La carte n’a pas pu être chargée. Réessayez dans un moment.</p>}
      {!liste && !erreur && <p>Chargement de la carte…</p>}
      {liste && liste.length === 0 && <p>Aucun établissement à afficher pour le moment.</p>}
      {liste && liste.length > 0 && (
        <>
          <div ref={zone} role="region" aria-label="Carte des établissements" data-carte-etablissements style={{ height: 'min(70vh, 520px)', minHeight: 320, borderRadius: 18, border: '1px solid #d5dfeb', zIndex: 0 }} />
          <ul data-liste-etablissements style={{ margin: '14px 0 0', paddingLeft: 20, columns: '2 260px', fontSize: 15, lineHeight: 1.7 }}>
            {liste.map(e => <li key={`${e.nom}|${e.commune}`}>{e.nom} — {e.commune}</li>)}
          </ul>
        </>)}
      <p style={{ fontSize: 13.5, color: '#475569', marginTop: 14 }}>
        Vous enseignez dans un établissement et ne souhaitez pas qu’il figure sur cette carte ? Écrivez-moi (lien « Contact » en bas de page) : je le retire.
      </p>
    </main>);
}
