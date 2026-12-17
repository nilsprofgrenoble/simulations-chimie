// Signalement automatique d'un plantage de page à l'administrateur (voir FiletSecurite.jsx pour ce qui est envoyé et les plafonds).
import { envoyerSignalement } from "./serveur";

const CLE = "plantages-signales-v1";
const ERREUR_DE_VERSION = /dynamically imported module|Importing a module script failed|Loading chunk|Failed to fetch dynamically/i;   // nouvelle version publiée : rien à signaler

export function signalerPlantage(erreur, info, zone = "page") {
  try {
    const msg = String(erreur?.message || erreur || "erreur inconnue").slice(0, 200);
    if (ERREUR_DE_VERSION.test(msg)) return;
    const jour = new Date().toISOString().slice(0, 10), cle = `${zone}|${msg}`;
    let deja = {};
    try { deja = JSON.parse(window.localStorage.getItem(CLE) || "{}") || {}; } catch { deja = {}; }
    if (deja.jour !== jour) deja = { jour, cles: [] };
    if (deja.cles.includes(cle) || deja.cles.length >= 3) return;
    deja.cles.push(cle);
    try { window.localStorage.setItem(CLE, JSON.stringify(deja)); } catch { /* sans mémorisation */ }
    const ou = (s, n) => String(s || "").split("\n").map(x => x.trim()).filter(Boolean).slice(0, n).join(" / ");
    const params = new URLSearchParams(window.location.search);
    envoyerSignalement({
      motif: "bug",
      message: `[automatique] ${zone} : ${msg} — ${ou(erreur?.stack, 3)} — ${ou(info?.componentStack, 3)}`.replace(/\s+/g, " ").slice(0, 600),
      page: (window.location.pathname + window.location.search).slice(0, 400),
      sim_id: Number(params.get("sim")) || null,
      appareil: (navigator.userAgent || "").slice(0, 200),
    }).catch(() => { /* hors ligne : tant pis */ });
  } catch { /* le filet ne doit jamais planter lui-même */ }
}
