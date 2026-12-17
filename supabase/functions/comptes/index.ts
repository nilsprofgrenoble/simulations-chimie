// ════════════════════════════════════════════════════════════════════════════
//  FONCTION SERVEUR « comptes » — création et gestion des comptes élèves
//  À déployer dans Supabase → Edge Functions → Deploy a new function → Via Editor,
//  sous le nom « comptes ». Elle seule utilise la clé secrète (fournie
//  automatiquement par Supabase côté serveur : elle n'apparaît jamais dans le site).
//
//  Seul un professeur connecté (présent dans la table « professeurs ») peut l'appeler,
//  et seulement pour SES classes. Actions (corps JSON, champ « action ») :
//    creer_classe     { nom, prefixe, nombre, site? } → crée la classe et « nombre » comptes ; « site » : paillasse (défaut) | energy | deux ; energy et deux demandent
//                                                 l'accès à Energy@School (accordé par l'administrateur, voir « acces_energy »)
//    ajouter_eleves   { classe_id, nombre }     → ajoute des comptes à la suite
//    reinitialiser    { identifiant }           → nouveau mot de passe pour un élève
//    supprimer_eleve  { identifiant }           → supprime le compte et toutes ses données
//    supprimer_classe { classe_id }             → supprime la classe, ses comptes et leurs données
//    partager         { classe_id, email }      → ajoute un co-professeur (déjà professeur sur le site) à la classe
//    retirer_prof     { classe_id, prof_id }    → retire un co-professeur
//    quitter_classe   { classe_id }             → un co-professeur quitte la classe
//    creer_prof       { email, nom, invite?, energy? } → ADMINISTRATEUR seul : crée un compte professeur (mot de passe affiché une seule fois) ; « energy » : accès Energy@School
//    acces_energy     { email, valeur }         → ADMINISTRATEUR seul : accorde ou retire à un professeur l'accès à Energy@School
//    lister_profs     {}                        → ADMINISTRATEUR seul : liste des professeurs (nom, email, rôle)
//    changer_role     { email, role }           → ADMINISTRATEUR seul : « admin », « prof » ou « invite » (jamais pour soi-même)
//    reinitialiser_prof { email }               → ADMINISTRATEUR seul : nouveau mot de passe d'un professeur (affiché une seule fois)
//    supprimer_prof   { email, forcer? }        → ADMINISTRATEUR seul : supprime un professeur ; s'il possède des classes, il faut « forcer »
//                                                 (ses classes et les comptes élèves sont alors supprimés)
//  Rôles : « admin » (tout), « prof » (crée ses classes), « invite » (droits limités : voit les classes qu'on lui partage, donne des devoirs,
//  règle le chapitre en cours ; ne crée NI classe NI compte élève). « invite » demande supabase/16-profs-invites.sql.
//  Droits : le propriétaire de la classe peut tout. Un co-professeur peut ajouter des comptes et réinitialiser des mots de passe,
//  mais NI supprimer un compte, NI supprimer la classe, NI partager, NI retirer un professeur (supprimer_eleve, supprimer_classe,
//  partager, retirer_prof : propriétaire seulement).
//  Les mots de passe ne sont renvoyés qu'une fois, au moment de leur création : à imprimer.
// ════════════════════════════════════════════════════════════════════════════
import { createClient } from 'npm:@supabase/supabase-js@2.117.3';   // version figée : pas de mise à jour surprise

// Adresses fictives (domaine réservé, qui ne peut appartenir à personne) : aucun email n'est jamais envoyé.
// Le site utilise la même convention pour la connexion : identifiant « tstl1-07 » → tstl1-07@eleves.example.com
const DOMAINE = 'eleves.example.com';
const MAX_PAR_APPEL = 40;
const MAX_PAR_CLASSE = 60;      // garde-fous si un compte professeur était utilisé par quelqu'un d'autre
const MAX_CLASSES = 30;
const MAX_PROFS = 40;           // garde-fou sur le nombre de comptes professeur créés par l'administrateur (les inscriptions libres ont leur propre plafond : fonction « inscription-prof »)
const MAX_CLASSES_LIBRE = 8;    // un professeur inscrit librement (adresse académique) a des plafonds plus bas : 8 classes ; l'administrateur peut le passer en « prof » normal en le recréant ou nous écrire
// Mot de passe fort (16 caractères, sans caractères ambigus) pour un compte professeur
const ALPHA = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function motDePasseProf(): string {
  const r = new Uint32Array(16);
  crypto.getRandomValues(r);
  return Array.from(r, (x) => ALPHA[x % ALPHA.length]).join('');
}

// Sites autorisés à appeler la fonction (le contrôle réel est la connexion du professeur)
const ORIGINES = ['https://paillasse-virtuelle.fr', 'https://www.paillasse-virtuelle.fr', 'https://nilsprofgrenoble.github.io', 'http://localhost:5173', 'http://localhost:4173', 'http://localhost:4182'];
const entetes = (req: Request) => {
  const o = req.headers.get('Origin') ?? '';
  return {
    // Origine inconnue : aucun en-tête CORS, le navigateur bloque alors la lecture de la réponse
    ...(ORIGINES.includes(o) ? { 'Access-Control-Allow-Origin': o } : {}),
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
    'Content-Type': 'application/json',
  };
};

// Mot de passe lisible et facile à recopier : « bako-tiru-47 » (≈ 4,7 milliards de possibilités)
const CONS = 'bcdfghjklmnprstvz', VOY = 'aeiou';
function motDePasse(): string {
  const r = new Uint32Array(5);
  crypto.getRandomValues(r);
  const syl = (x: number) => CONS[x % CONS.length] + VOY[Math.floor(x / 1000) % VOY.length];
  return `${syl(r[0])}${syl(r[1])}-${syl(r[2])}${syl(r[3])}-${10 + (r[4] % 90)}`;
}
const identifiantDe = (prefixe: string, n: number) => `${prefixe}-${String(n).padStart(2, '0')}`;

Deno.serve(async (req) => {
  const h = entetes(req);
  const rep = (statut: number, corps: unknown) => new Response(JSON.stringify(corps), { status: statut, headers: h });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  if (req.method !== 'POST') return rep(405, { erreur: 'Méthode non autorisée.' });

  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!url || !secret) return rep(500, { erreur: 'Configuration du serveur incomplète (clé de service absente).' });
  const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

  // ── Qui appelle ? Un professeur connecté, sinon refus ──
  const jeton = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: qui, error: errQui } = await admin.auth.getUser(jeton);
  if (errQui || !qui?.user) return rep(401, { erreur: 'Connexion requise.' });
  const profId = qui.user.id;
  const { data: prof, error: errProf } = await admin.from('professeurs').select('*').eq('user_id', profId).maybeSingle();
  if (errProf) return rep(500, { erreur: `Erreur du serveur (base de données) : ${errProf.message}` });
  if (!prof) return rep(403, { erreur: 'Action réservée aux professeurs.' });
  const estInvite = !!(prof as { invite?: boolean }).invite;   // colonne ajoutée par 16-profs-invites.sql ; absente avant : personne n'est invité

  let corps: Record<string, unknown>;
  try { corps = await req.json(); } catch { return rep(400, { erreur: 'Requête illisible.' }); }

  // Classe dont le professeur appelant est PROPRIÉTAIRE, ou null
  const maClasse = async (classeId: unknown) => {
    if (typeof classeId !== 'string') return null;
    const { data, error } = await admin.from('classes').select('id, prefixe, nom').eq('id', classeId).eq('prof_id', profId).maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  };
  // Le professeur appelant est-il co-professeur de cette classe ?
  const estCoProf = async (classeId: string) => {
    const { data, error } = await admin.from('classes_profs').select('prof_id').eq('classe_id', classeId).eq('prof_id', profId).maybeSingle();
    if (error) throw new Error(error.message);
    return !!data;
  };
  // Classe dont le professeur appelant est propriétaire OU co-professeur, ou null
  const maClasseOuPartagee = async (classeId: unknown) => {
    if (typeof classeId !== 'string') return null;
    const { data, error } = await admin.from('classes').select('id, prefixe, nom, prof_id').eq('id', classeId).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    return data.prof_id === profId || (await estCoProf(data.id)) ? data : null;
  };
  // Élève d'une classe du professeur appelant (propriétaire ou co-professeur), ou null ; « proprio » : l'appelant possède la classe
  const monEleve = async (identifiant: unknown) => {
    if (typeof identifiant !== 'string') return null;
    const { data, error } = await admin.from('eleves').select('user_id, identifiant, classe_id, classes!inner(prof_id)').eq('identifiant', identifiant.trim().toLowerCase()).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    const proprio = (data.classes as unknown as { prof_id: string }).prof_id === profId;
    if (!proprio && !(await estCoProf(data.classe_id))) return null;
    return { ...data, proprio };
  };
  // Crée « nombre » comptes à la suite des existants
  const creerComptes = async (classe: { id: string; prefixe: string }, nombre: number) => {
    const { data: existants, error: errEx } = await admin.from('eleves').select('identifiant').eq('classe_id', classe.id);
    if (errEx) throw new Error(errEx.message);
    if ((existants ?? []).length + nombre > MAX_PAR_CLASSE) throw new Error(`Une classe ne peut pas dépasser ${MAX_PAR_CLASSE} comptes.`);
    let n = Math.max(0, ...(existants ?? []).map((e) => Number(e.identifiant.split('-').pop()) || 0));
    // Aussi après les numéros pris par des comptes arrivés d'une autre classe (anciens identifiants encore valables compris)
    const { data: dernier } = await admin.rpc('dernier_numero', { p_prefixe: classe.prefixe });
    n = Math.max(n, Number(dernier) || 0);
    const comptes: { identifiant: string; mot_de_passe?: string; erreur?: string }[] = [];
    for (let i = 0; i < nombre; i++) {
      n += 1;
      const identifiant = identifiantDe(classe.prefixe, n), mot_de_passe = motDePasse();
      const { data: cree, error } = await admin.auth.admin.createUser({ email: `${identifiant}@${DOMAINE}`, password: mot_de_passe, email_confirm: true });
      if (error || !cree?.user) { comptes.push({ identifiant, erreur: error?.message ?? 'création impossible' }); continue; }
      const { error: errEl } = await admin.from('eleves').insert({ user_id: cree.user.id, classe_id: classe.id, identifiant });
      if (errEl) { await admin.auth.admin.deleteUser(cree.user.id); comptes.push({ identifiant, erreur: errEl.message }); continue; }
      comptes.push({ identifiant, mot_de_passe });
    }
    return comptes;
  };
  // Professeur retrouvé par son adresse (identifiant), ou null
  const profParEmail = async (email: unknown) => {
    const adresse = String(email ?? '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adresse)) return null;
    const { data, error } = await admin.rpc('prof_par_email', { e: adresse });
    if (error) throw new Error(error.message);
    return (data as string | null) ?? null;
  };
  const nombreValide = (x: unknown) => Number.isInteger(x) && (x as number) >= 1 && (x as number) <= MAX_PAR_APPEL;

  try {
  switch (corps.action) {
    case 'creer_classe': {
      if (estInvite) return rep(403, { erreur: 'Un compte invité ne peut pas créer de classe. Demandez à l’administrateur de vous en partager une.' });
      // Site des élèves : Paillasse par défaut ; « energy » et « deux » demandent l'accès à Energy@School (administrateur : toujours)
      const site = corps.site === undefined ? 'paillasse' : String(corps.site);
      if (!['paillasse', 'energy', 'deux'].includes(site)) return rep(400, { erreur: 'Site inconnu.' });
      const accesEnergy = !!(prof as { admin?: boolean }).admin || !!(prof as { acces_energy?: boolean }).acces_energy;
      if (site !== 'paillasse' && !accesEnergy) return rep(403, { erreur: 'Votre compte n’est pas autorisé à utiliser Energy@School : demandez-le à l’administrateur du site.' });
      const nom = String(corps.nom ?? '').trim(), prefixe = String(corps.prefixe ?? '').trim().toLowerCase();
      if (nom.length < 1 || nom.length > 40) return rep(400, { erreur: 'Nom de classe : 1 à 40 caractères.' });
      if (!/^[a-z0-9]{2,12}$/.test(prefixe)) return rep(400, { erreur: 'Préfixe : 2 à 12 lettres minuscules ou chiffres, sans espace ni accent (ex. tstl1).' });
      if (!nombreValide(corps.nombre)) return rep(400, { erreur: `Nombre d’élèves : entre 1 et ${MAX_PAR_APPEL}.` });
      const { count: nbClasses, error: errNb } = await admin.from('classes').select('id', { count: 'exact', head: true }).eq('prof_id', profId);
      if (errNb) throw new Error(errNb.message);
      const plafondClasses = (prof as { auto_inscrit?: boolean }).auto_inscrit ? MAX_CLASSES_LIBRE : MAX_CLASSES;   // auto_inscrit : supabase/23-inscription-profs.sql
      if ((nbClasses ?? 0) >= plafondClasses) return rep(400, { erreur: `Vous avez déjà ${plafondClasses} classes : supprimez-en une avant d’en créer une autre.` });
      const { data: classe, error } = await admin.from('classes').insert({ nom, prefixe, prof_id: profId, site }).select('id, prefixe, nom').single();
      if (error) return rep(409, { erreur: error.code === '23505' ? 'Ce préfixe est déjà utilisé : choisissez-en un autre.' : error.message });
      return rep(200, { classe, comptes: await creerComptes(classe, corps.nombre as number) });
    }
    case 'ajouter_eleves': {
      if (estInvite) return rep(403, { erreur: 'Un compte invité ne peut pas créer de comptes élèves.' });
      const classe = await maClasseOuPartagee(corps.classe_id);
      if (!classe) return rep(404, { erreur: 'Classe introuvable.' });
      if (!nombreValide(corps.nombre)) return rep(400, { erreur: `Nombre d’élèves : entre 1 et ${MAX_PAR_APPEL}.` });
      return rep(200, { classe, comptes: await creerComptes(classe, corps.nombre as number) });
    }
    case 'reinitialiser': {
      const el = await monEleve(corps.identifiant);
      if (!el) return rep(404, { erreur: 'Élève introuvable dans vos classes.' });
      const mot_de_passe = motDePasse();
      const { error } = await admin.auth.admin.updateUserById(el.user_id, { password: mot_de_passe });
      if (error) return rep(500, { erreur: error.message });
      return rep(200, { comptes: [{ identifiant: el.identifiant, mot_de_passe }] });
    }
    case 'supprimer_eleve': {
      const el = await monEleve(corps.identifiant);
      if (!el) return rep(404, { erreur: 'Élève introuvable dans vos classes.' });
      if (!el.proprio) return rep(403, { erreur: 'Seul le propriétaire de la classe peut supprimer un compte élève.' });
      const { error } = await admin.auth.admin.deleteUser(el.user_id);     // supprime aussi sa ligne et ses activités
      if (error) return rep(500, { erreur: error.message });
      return rep(200, { supprimes: [el.identifiant] });
    }
    case 'supprimer_classe': {
      const classe = await maClasse(corps.classe_id);
      if (!classe) return rep(403, { erreur: 'Seul le propriétaire de la classe peut la supprimer.' });
      const { data: eleves, error: errEl } = await admin.from('eleves').select('user_id, identifiant').eq('classe_id', classe.id);
      if (errEl) throw new Error(errEl.message);
      const echecs: string[] = [];
      for (const e of eleves ?? []) {
        const { error } = await admin.auth.admin.deleteUser(e.user_id);
        if (error) echecs.push(e.identifiant);
      }
      if (echecs.length) return rep(500, { erreur: `Comptes non supprimés : ${echecs.join(', ')}. Relancez la suppression.` });
      const { error: errDel } = await admin.from('classes').delete().eq('id', classe.id);
      if (errDel) throw new Error(errDel.message);
      return rep(200, { supprimes: (eleves ?? []).map((e) => e.identifiant) });
    }
    case 'partager': {
      const classe = await maClasse(corps.classe_id);
      if (!classe) return rep(403, { erreur: 'Seul le propriétaire de la classe peut la partager.' });
      const email = String(corps.email ?? '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return rep(400, { erreur: 'Adresse email invalide.' });
      const { data: coId, error: errPar } = await admin.rpc('prof_par_email', { e: email });
      if (errPar) throw new Error(errPar.message);
      if (!coId) return rep(404, { erreur: 'Aucun compte professeur avec cette adresse. Votre collègue doit d’abord avoir un compte professeur sur le site.' });
      if (coId === profId) return rep(400, { erreur: 'Vous êtes déjà propriétaire de cette classe.' });
      const { count, error: errNb } = await admin.from('classes_profs').select('prof_id', { count: 'exact', head: true }).eq('classe_id', classe.id);
      if (errNb) throw new Error(errNb.message);
      if ((count ?? 0) >= 5) return rep(400, { erreur: 'Une classe peut avoir 5 co-professeurs au plus.' });
      const { error } = await admin.from('classes_profs').upsert({ classe_id: classe.id, prof_id: coId }, { onConflict: 'classe_id,prof_id', ignoreDuplicates: true });
      if (error) throw new Error(error.message);
      return rep(200, { ok: true });
    }
    case 'retirer_prof': {
      const classe = await maClasse(corps.classe_id);
      if (!classe) return rep(403, { erreur: 'Seul le propriétaire de la classe peut retirer un professeur.' });
      if (typeof corps.prof_id !== 'string') return rep(400, { erreur: 'Professeur inconnu.' });
      const { error } = await admin.from('classes_profs').delete().eq('classe_id', classe.id).eq('prof_id', corps.prof_id);
      if (error) throw new Error(error.message);
      return rep(200, { ok: true });
    }
    case 'creer_prof': {
      if (!prof.admin) return rep(403, { erreur: 'Seul l’administrateur peut créer un compte professeur.' });
      const email = String(corps.email ?? '').trim().toLowerCase(), nom = String(corps.nom ?? '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return rep(400, { erreur: 'Adresse email invalide.' });
      if (nom.length < 1 || nom.length > 60) return rep(400, { erreur: 'Nom : 1 à 60 caractères.' });
      const { count, error: errNb } = await admin.from('professeurs').select('user_id', { count: 'exact', head: true }).neq('auto_inscrit', true);
      if (errNb) throw new Error(errNb.message);
      if ((count ?? 0) >= MAX_PROFS) return rep(400, { erreur: `Limite de ${MAX_PROFS} professeurs atteinte.` });
      const invite = corps.invite !== false;     // par défaut : compte invité (droits limités), sauf demande contraire explicite
      const mot_de_passe = motDePasseProf();
      const { data: cree, error } = await admin.auth.admin.createUser({ email, password: mot_de_passe, email_confirm: true });
      if (error || !cree?.user) return rep(409, { erreur: /already|registered|exists/i.test(error?.message ?? '') ? 'Un compte existe déjà avec cette adresse.' : (error?.message ?? 'Création impossible.') });
      const { error: errIns } = await admin.from('professeurs').insert({ user_id: cree.user.id, nom, admin: false, invite, ...(corps.energy === true ? { acces_energy: true } : {}) });
      if (errIns) {
        await admin.auth.admin.deleteUser(cree.user.id);
        if (/invite/i.test(errIns.message)) return rep(409, { erreur: 'Le rôle « invité » n’est pas encore activé : exécutez le fichier 16-profs-invites.sql dans Supabase (une seule fois).' });
        throw new Error(errIns.message);
      }
      return rep(200, { email, nom, mot_de_passe, invite, energy: corps.energy === true });
    }
    case 'lister_profs': {
      if (!prof.admin) return rep(403, { erreur: 'Réservé à l’administrateur.' });
      const { data, error } = await admin.from('professeurs').select('*');
      if (error) throw new Error(error.message);
      // Adresses lues par une fonction de la base (supabase/23-inscription-profs.sql) : l'ancienne lecture ne voyait que les 200 premiers comptes, élèves compris
      const { data: liste, error: errU } = await admin.rpc('profs_emails');
      if (errU) throw new Error(errU.message);
      const emails = new Map(((liste ?? []) as { user_id: string; email: string; jamais_connecte: boolean }[]).map((u) => [u.user_id, u]));
      return rep(200, { profs: (data ?? []).map((p) => ({ nom: p.nom, admin: !!p.admin, invite: !!p.invite, acces_energy: !!p.acces_energy, auto_inscrit: !!p.auto_inscrit, jamais_connecte: !!emails.get(p.user_id)?.jamais_connecte, moi: p.user_id === profId, email: emails.get(p.user_id)?.email ?? '' })) });
    }
    case 'acces_energy': {
      if (!prof.admin) return rep(403, { erreur: 'Réservé à l’administrateur.' });
      const cible = await profParEmail(corps.email);
      if (!cible) return rep(404, { erreur: 'Aucun professeur avec cette adresse.' });
      if (typeof corps.valeur !== 'boolean') return rep(400, { erreur: 'Valeur invalide.' });
      const { error } = await admin.from('professeurs').update({ acces_energy: corps.valeur }).eq('user_id', cible);
      if (error) return rep(409, { erreur: /acces_energy/i.test(error.message) ? 'L’accès Energy@School n’est pas encore activé : exécutez le fichier 19-acces-energy.sql dans Supabase (une seule fois).' : error.message });
      return rep(200, { ok: true });
    }
    case 'changer_role': {
      if (!prof.admin) return rep(403, { erreur: 'Réservé à l’administrateur.' });
      const cible = await profParEmail(corps.email);
      if (!cible) return rep(404, { erreur: 'Aucun professeur avec cette adresse.' });
      if (cible === profId) return rep(400, { erreur: 'Vous ne pouvez pas changer votre propre rôle (vous perdriez l’accès d’administrateur).' });
      const role = corps.role;
      if (role !== 'admin' && role !== 'prof' && role !== 'invite') return rep(400, { erreur: 'Rôle inconnu.' });
      const { error } = await admin.from('professeurs').update({ admin: role === 'admin', invite: role === 'invite' }).eq('user_id', cible);
      if (error) return rep(409, { erreur: /invite/i.test(error.message) ? 'Le rôle « invité » n’est pas encore activé : exécutez le fichier 16-profs-invites.sql dans Supabase (une seule fois).' : error.message });
      return rep(200, { ok: true });
    }
    case 'reinitialiser_prof': {
      if (!prof.admin) return rep(403, { erreur: 'Réservé à l’administrateur.' });
      const cible = await profParEmail(corps.email);
      if (!cible) return rep(404, { erreur: 'Aucun professeur avec cette adresse.' });
      if (cible === profId) return rep(400, { erreur: 'Pour votre propre mot de passe, utilisez « Changer mon mot de passe ».' });
      const mot_de_passe = motDePasseProf();
      const { error } = await admin.auth.admin.updateUserById(cible, { password: mot_de_passe });
      if (error) return rep(500, { erreur: error.message });
      return rep(200, { email: String(corps.email).trim().toLowerCase(), mot_de_passe });
    }
    case 'supprimer_prof': {
      if (!prof.admin) return rep(403, { erreur: 'Réservé à l’administrateur.' });
      const cible = await profParEmail(corps.email);
      if (!cible) return rep(404, { erreur: 'Aucun professeur avec cette adresse.' });
      if (cible === profId) return rep(400, { erreur: 'Vous ne pouvez pas supprimer votre propre compte.' });
      const { data: fiche, error: errFiche } = await admin.from('professeurs').select('admin').eq('user_id', cible).maybeSingle();
      if (errFiche) throw new Error(errFiche.message);
      if (fiche?.admin) return rep(400, { erreur: 'Ce professeur est administrateur : retirez-lui d’abord ce rôle.' });
      const { data: classes, error: errCl } = await admin.from('classes').select('id, nom').eq('prof_id', cible);
      if (errCl) throw new Error(errCl.message);
      if ((classes ?? []).length && corps.forcer !== true) {
        return rep(409, { erreur: `Ce professeur possède ${(classes ?? []).length} classe(s) : les supprimer effacerait aussi les comptes et les résultats de ses élèves.`, classes: (classes ?? []).length, confirmation: true });
      }
      // On supprime d'abord les comptes élèves de ses classes (sinon ils resteraient sans classe), puis son compte (qui supprime ses classes)
      const echecs: string[] = [];
      for (const c of classes ?? []) {
        const { data: eleves, error: errEl } = await admin.from('eleves').select('user_id, identifiant').eq('classe_id', c.id);
        if (errEl) throw new Error(errEl.message);
        for (const e of eleves ?? []) {
          const { error } = await admin.auth.admin.deleteUser(e.user_id);
          if (error) echecs.push(e.identifiant);
        }
      }
      if (echecs.length) return rep(500, { erreur: `Comptes élèves non supprimés : ${echecs.join(', ')}. Relancez la suppression.` });
      const { error } = await admin.auth.admin.deleteUser(cible);
      if (error) return rep(500, { erreur: error.message });
      return rep(200, { ok: true, classes: (classes ?? []).length });
    }
    case 'quitter_classe': {
      if (typeof corps.classe_id !== 'string') return rep(400, { erreur: 'Classe inconnue.' });
      const { error } = await admin.from('classes_profs').delete().eq('classe_id', corps.classe_id).eq('prof_id', profId);
      if (error) throw new Error(error.message);
      return rep(200, { ok: true });
    }
    default:
      return rep(400, { erreur: 'Action inconnue.' });
  }
  } catch (err) {
    return rep(500, { erreur: `Erreur du serveur : ${err instanceof Error ? err.message : String(err)}` });
  }
});
