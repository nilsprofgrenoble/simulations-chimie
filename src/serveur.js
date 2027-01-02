// ════════════════════════════════════════════════════════════════════════════
//  CLIENT DU SERVEUR (Supabase) — connexion des élèves et des professeurs, lecture et écriture des données.
//  Aucune dépendance : on parle directement aux trois services de Supabase (connexion, base, fonction « comptes »).
//  La clé ci-dessous est la clé « publishable » : elle est faite pour être publique. Ce qu'un utilisateur peut lire
//  ou écrire est décidé par les règles d'accès de la base (supabase/01-base.sql), pas par cette clé.
//  La clé secrète n'est JAMAIS dans le site.
// ════════════════════════════════════════════════════════════════════════════
import { useSyncExternalStore } from 'react';

const URL_SB = (import.meta.env.VITE_SB_URL || 'https://pqgzlklnynbkgiwmbzdj.supabase.co').replace(/\/$/, '');
const CLE_PUBLIQUE = import.meta.env.VITE_SB_KEY || 'sb_publishable_i2K6w3cEgTNcgmLWhuYx8w_9gXT6-tB';
export const DOMAINE = 'eleves.example.com';       // adresses fictives des élèves (voir supabase/functions/comptes)
const CLE_STOCKAGE = 'sb-session-v1';

// ── Session : gardée dans l'onglet (sessionStorage), ou dans le navigateur si l'élève coche « rester connecté » ──
// Cadre invisible de récolte des fiches (?recolte=1) : il ne doit jamais voir, renouveler ni effacer la session de l'élève (le jeton partagé serait invalidé)
const EN_RECOLTE = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('recolte');
function stockage(persistant) { if (EN_RECOLTE) return null; try { return persistant ? window.localStorage : window.sessionStorage; } catch { return null; } }
function lireSession() {
  for (const p of [false, true]) {
    try {
      const s = JSON.parse(stockage(p)?.getItem(CLE_STOCKAGE) || 'null');
      if (s && s.access_token && s.refresh_token) return { ...s, persistant: p };
    } catch { /* session illisible : on l'ignore */ }
  }
  return null;
}
let session = lireSession();
const lignee = new Set();   // jetons de renouvellement déjà remplacés dans cet onglet (pour répondre à un onglet resté sur l'un d'eux)
const abonnes = new Set();
function ecrireSession(s) {
  if (!s || s.user?.id !== session?.user?.id) lignee.clear();   // déconnexion ou autre compte : les anciens jetons ne sont plus à donner
  session = s;
  for (const p of [false, true]) {
    try {
      if (s && p === !!s.persistant) stockage(p)?.setItem(CLE_STOCKAGE, JSON.stringify(s));
      else stockage(p)?.removeItem(CLE_STOCKAGE);
    } catch { /* indisponible */ }
  }
  abonnes.forEach(f => f());
}
// Plusieurs onglets ouverts avec « rester connecté » partagent la même session. Quand l'un renouvelle le jeton,
// les autres doivent reprendre le nouveau : réutiliser l'ancien ferait croire à Supabase à un vol de jeton,
// et il fermerait la session partout. Même chose pour une déconnexion faite dans un autre onglet.
const jetonsDe = s => ({ access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at });
function relireAutresOnglets() {
  if (!session?.persistant) return;
  try {
    const s = JSON.parse(window.localStorage.getItem(CLE_STOCKAGE) || 'null');
    if (s?.refresh_token && s.refresh_token !== session.refresh_token) session = { ...session, ...jetonsDe(s) };
  } catch { /* indisponible */ }
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (EN_RECOLTE || e.key !== CLE_STOCKAGE) return;
    try { if (e.storageArea !== window.localStorage) return; } catch { return; }
    let s = null;
    try { s = JSON.parse(e.newValue || 'null'); } catch { /* illisible */ }
    if (!s?.refresh_token) { if (session?.persistant) { session = null; abonnes.forEach(f => f()); } return; }
    session = session ? { ...session, ...jetonsDe(s), profil: s.profil || session.profil } : { ...s, persistant: true };
    abonnes.forEach(f => f());
  });
}
// Un lien du site ouvert dans un nouvel onglet doit garder la connexion. Sans « rester connecté », elle est dans sessionStorage, que le
// navigateur ne copie PAS vers un onglet ouvert par target="_blank" (noopener implicite) : on demande la copie, pour nos propres pages seulement.
if (typeof document !== 'undefined' && !EN_RECOLTE) for (const type of ['click', 'auxclick']) document.addEventListener(type, e => {
  const a = e.target?.closest?.('a[target="_blank"]');
  if (a && a.origin === window.location.origin) a.rel = 'opener';
}, true);
export const getSession = () => session;
const abonner = f => { abonnes.add(f); return () => abonnes.delete(f); };
export const surSession = abonner;      // abonnement aux changements de session (connexion, déconnexion, profil chargé)
export const useSession = () => useSyncExternalStore(abonner, getSession, getSession);
export const estEleve = s => s?.profil?.role === 'eleve';
export const estProf = s => s?.profil?.role === 'prof';

class ErreurServeur extends Error { constructor(message, statut) { super(message); this.statut = statut; } }
const messageDe = async r => {
  try { const j = await r.json(); return j.erreur || j.error_description || j.msg || j.message || j.error || `Erreur ${r.status}`; } catch { return `Erreur ${r.status}`; }
};

// ── Jeton d'accès : renouvelé automatiquement quand il approche de son expiration ──
// Un document ouvert dans un NOUVEL ONGLET reçoit une copie de la session de l'onglet d'origine (même jeton de renouvellement), même sans
// « rester connecté ». Chaque jeton de renouvellement ne sert qu'une fois : quand les deux onglets le renouvelaient chacun de leur côté
// (au bout d'une heure environ), Supabase refusait le second (« refresh_token_already_used », 9 fois pendant la séance du 17/12/2026),
// l'élève était déconnecté et devait se reconnecter.
// Désormais les onglets du site se passent les jetons renouvelés (canal entre onglets, rien n'est écrit sur l'appareil) et ne renouvellent
// jamais en même temps (verrou partagé entre onglets).
const canal = typeof BroadcastChannel !== 'undefined' && !EN_RECOLTE ? new BroadcastChannel('sb-jetons-v1') : null;
// sous Node (scripts de construction du site, qui chargent ce fichier), un canal ouvert empêcherait le script de se terminer
canal?.unref?.();
const nouveauxJetons = j => ({ access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600) });
function adopterJetons(ancien, j) {
  if (!session || session.refresh_token !== ancien || !j?.refresh_token || j.refresh_token === ancien) return false;
  lignee.add(ancien);
  ecrireSession({ ...session, ...jetonsDe(j) });
  return true;
}
const attentes = new Map();
let demandeConnexion = null;
if (canal) canal.onmessage = e => {
  const m = e.data || {};
  // onglet ouvert depuis un lien du site (Ctrl-clic, clic molette) : il n'a pas reçu la copie de la connexion, il la demande
  if (m.type === 'connexion?') { if (session) canal.postMessage({ type: 'connexion', n: m.n, session }); return; }
  if (m.type === 'connexion') { if (!session && m.n === demandeConnexion && m.session?.refresh_token) ecrireSession(m.session); return; }
  if (!session || m.uid !== session.user?.id) return;   // seulement entre onglets du même compte
  if (m.type === 'renouvele') adopterJetons(m.de, m.jetons);   // un autre onglet vient de renouveler le jeton que cet onglet utilise aussi
  else if (m.type === 'demande' && lignee.has(m.rt)) canal.postMessage({ type: 'reponse', n: m.n, uid: m.uid, de: m.rt, jetons: jetonsDe(session) });
  else if (m.type === 'reponse' && attentes.has(m.n)) { attentes.get(m.n)(m); attentes.delete(m.n); }
};
// seulement pour un onglet neuf venu d'une page du site : une adresse tapée à la main ou un favori ne récupère aucune connexion
if (canal && !session && typeof document !== 'undefined' && window.history.length === 1 && document.referrer.startsWith(`${window.location.origin}/`)) {
  demandeConnexion = Math.random().toString(36).slice(2);
  canal.postMessage({ type: 'connexion?', n: demandeConnexion });
}
// Un autre onglet a-t-il déjà renouvelé ce jeton ? (réponse attendue au plus 250 ms)
function demanderAutresOnglets(rt) {
  if (!canal || !rt) return Promise.resolve(null);
  const n = Math.random().toString(36).slice(2);
  return new Promise(ok => {
    const t = setTimeout(() => { attentes.delete(n); ok(null); }, 250);
    attentes.set(n, m => { clearTimeout(t); ok(m.de === rt ? m.jetons : null); });
    canal.postMessage({ type: 'demande', n, rt, uid: session?.user?.id });
  });
}
const avecVerrou = f => (typeof navigator !== 'undefined' && navigator.locks?.request ? navigator.locks.request('sb-renouvellement', f) : f());
let renouvellement = null;
async function renouveler(force = false) {
  if (renouvellement) return renouvellement;
  if (!session) throw new ErreurServeur('Non connecté.', 401);
  const avant = session.refresh_token;
  renouvellement = (async () => {
    try {
      await avecVerrou(async () => {
        relireAutresOnglets();
        // déjà renouvelé par un autre onglet (pendant l'attente du verrou), ou pas encore nécessaire (force : le serveur a refusé le jeton)
        if (!session || session.refresh_token !== avant || (!force && session.expires_at - Date.now() / 1000 >= 60)) return;
        if (adopterJetons(avant, await demanderAutresOnglets(avant))) return;
        const s = session;
        let r = null;
        try {
          r = await fetch(`${URL_SB}/auth/v1/token?grant_type=refresh_token`, {
            method: 'POST', headers: { apikey: CLE_PUBLIQUE, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token }) });
        } catch { throw new ErreurServeur('Serveur injoignable : vérifiez votre connexion internet.', 0); }
        if (!r.ok) {
          // refusé : un autre onglet l'a peut-être renouvelé juste avant (navigateur sans verrou partagé) ; sinon, la session est vraiment finie
          if (adopterJetons(avant, await demanderAutresOnglets(avant))) return;
          if (r.status >= 400 && r.status < 500 && session?.refresh_token === avant) ecrireSession(null);
          throw new ErreurServeur('Session expirée : reconnectez-vous.', r.status);
        }
        const j = nouveauxJetons(await r.json());
        if (session && session.refresh_token === avant) {
          lignee.add(avant);
          ecrireSession({ ...session, ...j });
          if (canal) canal.postMessage({ type: 'renouvele', uid: session.user?.id, de: avant, jetons: j });
        }
      });
    } finally { renouvellement = null; }
  })();
  return renouvellement;
}
async function jeton() {
  if (!session) throw new ErreurServeur('Non connecté.', 401);
  if (session.expires_at - Date.now() / 1000 < 60) await renouveler();
  return session.access_token;
}
async function appeler(url, { method = 'GET', corps, entetes = {}, keepalive = false } = {}) {
  const faire = async () => fetch(url, {
    method, keepalive,
    headers: { apikey: CLE_PUBLIQUE, Authorization: `Bearer ${await jeton()}`, 'Content-Type': 'application/json', ...entetes },
    body: corps === undefined ? undefined : JSON.stringify(corps) });
  let r = await faire();
  if (r.status === 401 && session) { try { await renouveler(true); r = await faire(); } catch { /* on traite la réponse d'origine */ } }
  if (!r.ok) throw new ErreurServeur(await messageDe(r), r.status);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

// ── Base de données (PostgREST) ──
export const rest = (chemin, options) => appeler(`${URL_SB}/rest/v1/${chemin}`, options);
// Classement public (supabase/13-classement.sql) : ouvert à tous, même sans compte. Seule la clé publique est envoyée.
// Signalement d'un problème (supabase/21-signalements.sql) : ouvert à tous, même sans compte, en écriture seule. Seule la clé publique est envoyée.
export async function envoyerSignalement(corps) {
  let r;
  // Avec un auteur (case « Joindre mon identifiant » cochée), le jeton du compte est envoyé : la base vérifie que l'auteur est bien le compte connecté.
  const entetes = { apikey: CLE_PUBLIQUE, 'Content-Type': 'application/json', Prefer: 'return=minimal' };
  if (corps.auteur) entetes.Authorization = `Bearer ${await jeton()}`;
  try { r = await fetch(`${URL_SB}/rest/v1/signalements`, { method: 'POST', headers: entetes, body: JSON.stringify(corps) }); }
  catch { throw new ErreurServeur('Serveur injoignable : vérifiez votre connexion internet.', 0); }
  if (!r.ok) throw new ErreurServeur(await messageDe(r), r.status);
}
// Remerciement : signalements traités dont l'auteur (compte connecté) n'a pas encore vu le message (supabase/63-signalements-auteur.sql)
export const merciSignalements = () => rest('rpc/mes_merci_signalements', { method: 'POST', corps: {} });
export const merciSignalementsVus = ids => rest('rpc/merci_signalements_vu', { method: 'POST', corps: { ids } });
// Administrateur : auteur de chaque signalement (identifiant et classe)
export const auteursSignalements = () => rest('rpc/signalements_auteurs', { method: 'POST', corps: {} });

// Capture d'écran facultative (supabase/22-signalements-capture-etat.sql) : dépôt ouvert à tous (image JPEG légère), lecture et suppression réservées à l'administrateur.
export async function envoyerCapture(blob) {
  const chemin = `${crypto.randomUUID()}.jpg`;
  let r;
  try { r = await fetch(`${URL_SB}/storage/v1/object/signalements/${chemin}`, { method: 'POST', headers: { apikey: CLE_PUBLIQUE, 'Content-Type': 'image/jpeg' }, body: blob }); }
  catch { throw new ErreurServeur('Serveur injoignable : vérifiez votre connexion internet.', 0); }
  if (!r.ok) throw new ErreurServeur(await messageDe(r), r.status);
  return chemin;
}
export async function lireCapture(chemin) {
  const r = await fetch(`${URL_SB}/storage/v1/object/authenticated/signalements/${chemin}`, { headers: { apikey: CLE_PUBLIQUE, Authorization: `Bearer ${await jeton()}` } });
  if (!r.ok) throw new ErreurServeur(await messageDe(r), r.status);
  return r.blob();
}
export const supprimerCapture = chemin => appeler(`${URL_SB}/storage/v1/object/signalements/${chemin}`, { method: 'DELETE' });

// Images des documents (supabase/80-images-documents.sql) : dossier privé ; dépôt par l'utilisateur connecté dans son propre dossier,
// affichage par des liens signés valables un jour (lecture réservée aux utilisateurs connectés).
export async function envoyerImageDocument(blob) {
  const uid = session?.user?.id;
  if (!uid) return null;   // pas de compte : l'image reste dans le document (comme avant)
  const nom = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('');
  const chemin = `${uid}/${nom}.jpg`;
  const faire = async () => fetch(`${URL_SB}/storage/v1/object/images-documents/${chemin}`, {
    method: 'POST', headers: { apikey: CLE_PUBLIQUE, Authorization: `Bearer ${await jeton()}`, 'Content-Type': 'image/jpeg', 'Cache-Control': 'max-age=31536000, immutable' }, body: blob });
  let r;
  try { r = await faire(); if (r.status === 401) { await renouveler(true); r = await faire(); } }
  catch { throw new ErreurServeur('Serveur injoignable : vérifiez votre connexion internet.', 0); }
  if (!r.ok) throw new ErreurServeur(await messageDe(r), r.status);
  return chemin;
}
export const DUREE_LIEN_IMAGE = 86400;   // s
export async function signerImagesDocuments(chemins) {
  if (!session || !chemins.length) return [];
  const rep = await appeler(`${URL_SB}/storage/v1/object/sign/images-documents`, { method: 'POST', corps: { expiresIn: DUREE_LIEN_IMAGE, paths: chemins } });
  return (rep || []).filter(x => x && x.signedURL && !x.error).map(x => ({ chemin: x.path, url: `${URL_SB}/storage/v1${x.signedURL.startsWith('/') ? '' : '/'}${x.signedURL}` }));
}
// Fonctions ouvertes à tous, même sans compte (questions en direct avec un code, supabase/51) : seule la clé publique est envoyée.
export async function rpcPublic(nom, corps) {
  let r;
  try { r = await fetch(`${URL_SB}/rest/v1/rpc/${nom}`, { method: 'POST', headers: { apikey: CLE_PUBLIQUE, 'Content-Type': 'application/json' }, body: JSON.stringify(corps || {}) }); }
  catch { throw new ErreurServeur('Serveur injoignable : vérifie ta connexion internet.', 0); }
  if (!r.ok) throw new ErreurServeur(await messageDe(r), r.status);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
export async function lireClassementPublic() {
  let r;
  try { r = await fetch(`${URL_SB}/rest/v1/rpc/classement_public`, { method: 'POST', headers: { apikey: CLE_PUBLIQUE, 'Content-Type': 'application/json' }, body: '{}' }); }
  catch { throw new ErreurServeur('Serveur injoignable : vérifiez votre connexion internet.', 0); }
  if (!r.ok) throw new ErreurServeur(await messageDe(r), r.status);
  return r.json();
}
// Lit toutes les lignes, par pages de 1000
export async function toutLire(chemin) {
  const lignes = [];
  for (let debut = 0; ; debut += 1000) {
    const page = await rest(chemin, { entetes: { Range: `${debut}-${debut + 999}`, 'Range-Unit': 'items' } });
    lignes.push(...page);
    if (page.length < 1000) return lignes;
  }
}
// Fonction serveur « comptes » (création de classes et de comptes) : réservée aux professeurs
export const fonctionComptes = (action, params = {}) =>
  appeler(`${URL_SB}/functions/v1/comptes`, { method: 'POST', corps: { action, ...params } });

// ── Connexion ──
export const emailDe = identifiant => {
  const id = identifiant.replace(/\s+/g, '').toLowerCase();     // tolère espaces (« tstl1 - 07 ») et majuscules (clavier de téléphone)
  return id.includes('@') ? id : `${id}@${DOMAINE}`;       // un élève tape « tstl1-07 » ; un professeur, son adresse
};
// Adresse de connexion : un ancien identifiant (compte passé dans une nouvelle classe) reste accepté jusqu'à l'échéance (supabase/81) ;
// si la base ne répond pas, on retombe sur la règle d'avant
export async function adresseConnexion(identifiant) {
  const id = identifiant.replace(/\s+/g, '').toLowerCase();
  if (!id || id.includes('@')) return emailDe(identifiant);
  try { const a = await rpcPublic('adresse_connexion', { p_id: id }); if (typeof a === 'string' && a) return a; } catch { /* règle d'avant */ }
  return emailDe(identifiant);
}
// Élève sans classe (supabase/81) : il peut demander à rejoindre une classe avec le code affiché par le professeur
export const rejoindreClasse = code => rest('rpc/rejoindre_classe', { method: 'POST', corps: { p_code: code } });
export const maDemandeClasse = () => rest('rpc/ma_demande', { method: 'POST', corps: {} });
export const annulerDemandeClasse = () => rest('rpc/annuler_demande', { method: 'POST', corps: {} });
async function chargerProfil() {
  // « admin » existe après supabase/10-administrateur.sql ; sans ce script, on retombe sur la lecture d'avant (pas d'administrateur)
  // « invite » existe après supabase/16-profs-invites.sql : sans ce script, personne n'est invité
  let prof;
  // « acces_energy » existe après supabase/19-acces-energy.sql : accès à Energy@School accordé par l'administrateur (l'administrateur l'a toujours)
  try { prof = await rest('professeurs?select=nom,admin,invite,acces_energy'); } catch { try { prof = await rest('professeurs?select=nom,admin,invite'); } catch { try { prof = await rest('professeurs?select=nom,admin'); } catch { prof = await rest('professeurs?select=nom'); } } }
  if (prof.length) return { role: 'prof', nom: prof[0].nom, admin: !!prof[0].admin, invite: !!prof[0].invite, energy: !!prof[0].admin || !!prof[0].acces_energy };
  let el;
  // « sans_classe_jusqu » : supabase/81 (compte gardé sans classe jusqu'au 31 octobre)
  try { el = await rest('eleves?select=identifiant,classe_id,sans_classe_jusqu,classes(nom,site)'); } catch { el = await rest('eleves?select=identifiant,classe_id,classes(nom)'); }   // « site » : supabase/11-energy-at-school.sql
  if (el.length && el[0].classes?.site === 'energy') throw new ErreurServeur('Ce compte est réservé au site Energy@School.', 403);
  if (el.length) return { role: 'eleve', identifiant: el[0].identifiant, classe_id: el[0].classe_id, classe: el[0].classes?.nom || '', sansClasse: !el[0].classe_id, echeance: el[0].sans_classe_jusqu || null };
  return null;
}
export async function connexion(identifiant, motDePasse, persistant = false) {
  let r;
  try {
    r = await fetch(`${URL_SB}/auth/v1/token?grant_type=password`, {
      method: 'POST', headers: { apikey: CLE_PUBLIQUE, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: await adresseConnexion(identifiant), password: motDePasse }) });
  } catch { throw new ErreurServeur('Serveur injoignable : vérifiez votre connexion internet.', 0); }
  if (!r.ok) throw new ErreurServeur(r.status === 400 || r.status === 401 ? 'Identifiant ou mot de passe incorrect.' : await messageDe(r), r.status);
  const j = await r.json();
  ecrireSession({ access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600),
    user: { id: j.user?.id }, profil: null, persistant });
  try {
    const profil = await chargerProfil();
    if (!profil) { ecrireSession(null); throw new ErreurServeur('Ce compte n’est rattaché à aucune classe.', 403); }
    ecrireSession({ ...session, profil });
  } catch (e) { if (session) ecrireSession(null); throw e; }
}
export const avantDeconnexion = [];      // tâches à terminer pendant que l'élève est encore connecté (ex. envoyer sa progression)
export async function deconnexion() {
  const s = session;
  try { await Promise.race([Promise.allSettled(avantDeconnexion.map(f => f())), new Promise(r => setTimeout(r, 2000))]); } catch { /* sans importance */ }
  ecrireSession(null);
  if (s) { try { await fetch(`${URL_SB}/auth/v1/logout`, { method: 'POST', headers: { apikey: CLE_PUBLIQUE, Authorization: `Bearer ${s.access_token}` } }); } catch { /* sans importance */ } }
}
// Recharge le profil après un rechargement de la page (la session est restaurée sans profil à jour)
export async function restaurer() {
  if (!session) return;
  try { const profil = await chargerProfil(); if (profil) ecrireSession({ ...session, profil }); else ecrireSession(null); }
  catch (e) { if (e.statut === 401 || e.statut === 403) ecrireSession(null); }
}
export async function changerMotDePasse(nouveau) {
  await appeler(`${URL_SB}/auth/v1/user`, { method: 'PUT', corps: { password: nouveau } });
}

// ── Inscription d'un enseignant par adresse académique (fonction « inscription-prof ») ──
// Le mail contient un lien qui ramène sur « Mon compte » avec un jeton à usage unique dans l'adresse (après le « # »).
// On le lit tout de suite, on le range en mémoire (jamais sur disque) et on l'efface de la barre d'adresse.
let lienAuth = null;
if (typeof window !== 'undefined' && !EN_RECOLTE) {
  try {
    const h = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const type = h.get('type');
    if (h.get('access_token') && h.get('refresh_token') && (type === 'invite' || type === 'recovery')) {
      lienAuth = { access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), type,
        expires_at: Number(h.get('expires_at')) || Math.floor(Date.now() / 1000) + (Number(h.get('expires_in')) || 3600) };
    } else if (h.get('error_code') || (h.get('error') && h.get('error_description'))) {
      lienAuth = { erreur: 'Ce lien n’est plus valable (il ne sert qu’une fois et expire au bout d’un moment). Refaites une demande d’inscription : un nouveau mail vous sera envoyé.' };
    }
    if (lienAuth) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  } catch { /* adresse illisible : on l'ignore */ }
}
export const getLienAuth = () => lienAuth;
export async function demanderInscriptionProf({ email, nom, site_web = '' }) {
  let r;
  try {
    r = await fetch(`${URL_SB}/functions/v1/inscription-prof`, {
      method: 'POST', headers: { apikey: CLE_PUBLIQUE, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, nom, site_web }) });
  } catch { throw new ErreurServeur('Serveur injoignable : vérifiez votre connexion internet.', 0); }
  if (!r.ok) throw new ErreurServeur(await messageDe(r), r.status);
}
// Choisir son mot de passe depuis le lien du mail, puis être connecté
export async function terminerInscriptionProf(motDePasse) {
  const l = lienAuth;
  if (!l?.access_token) throw new ErreurServeur('Ce lien n’est plus valable. Refaites une demande d’inscription.', 400);
  let r;
  try {
    r = await fetch(`${URL_SB}/auth/v1/user`, {
      method: 'PUT', headers: { apikey: CLE_PUBLIQUE, Authorization: `Bearer ${l.access_token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ password: motDePasse }) });
  } catch { throw new ErreurServeur('Serveur injoignable : vérifiez votre connexion internet.', 0); }
  if (!r.ok) throw new ErreurServeur(r.status === 401 || r.status === 403 ? 'Ce lien n’est plus valable. Refaites une demande d’inscription.' : await messageDe(r), r.status);
  let u = null; try { u = await r.json(); } catch { /* réponse sans corps : sans importance */ }
  ecrireSession({ access_token: l.access_token, refresh_token: l.refresh_token, expires_at: l.expires_at, user: { id: u?.id }, profil: null, persistant: false });
  try {
    const profil = await chargerProfil();
    if (!profil || profil.role !== 'prof') { ecrireSession(null); throw new ErreurServeur('Mot de passe enregistré, mais ce compte n’est pas un compte enseignant : écrivez-moi.', 403); }
    ecrireSession({ ...session, profil });
    lienAuth = null;
  } catch (e) { if (session) ecrireSession(null); throw e; }
}

