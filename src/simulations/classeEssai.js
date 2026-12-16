// ═══════════════════════════════════════════════════════════════════════════
//  ESSAI « CRÉER SA CLASSE » (page 359) : logique pure, sans React ni réseau.
//  Les comptes sont fabriqués ici, jamais envoyés au serveur : identifiants « essai-01 » à « essai-30 » et mots de passe
//  au même format que les vrais (voir supabase/functions/comptes/index.ts : « bako-tiru-47 »), toujours les mêmes.
// ═══════════════════════════════════════════════════════════════════════════
export const NB_COMPTES_ESSAI = 30;
export const NOM_CLASSE_ESSAI = 'TSTL 1';
export const PREFIXE_ESSAI = 'essai';
// Collègue fictif invité au 4e temps (domaine réservé « exemple » : l'adresse n'existe pas, rien n'est envoyé)
export const COLLEGUE_ESSAI = { nom: 'Camille Martin', initiales: 'CM', email: 'camille.martin@ac-exemple.fr' };
export const CONS = 'bcdfghjklmnprstvz', VOY = 'aeiou';   // mêmes lettres que les vrais mots de passe

// Générateur pseudo-aléatoire à graine : mêmes mots de passe à chaque essai
function alea(graine) {
  let a = graine >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const identifiantEssai = (prefixe, n) => `${prefixe}-${String(n).padStart(2, '0')}`;
export function comptesEssai(prefixe = PREFIXE_ESSAI, nombre = NB_COMPTES_ESSAI) {
  const r = alea(2026);
  const syl = () => CONS[Math.floor(r() * CONS.length)] + VOY[Math.floor(r() * VOY.length)];
  return Array.from({ length: nombre }, (_, i) => ({ identifiant: identifiantEssai(prefixe, i + 1), mot_de_passe: `${syl()}${syl()}-${syl()}${syl()}-${10 + Math.floor(r() * 90)}` }));
}
// Préfixe proposé à partir du nom de la classe (même idée que le vrai formulaire : lettres minuscules et chiffres, sans accent)
export const prefixeDe = nom => String(nom || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
// Le formulaire est valide ? (même règle que le vrai : un nom, un préfixe de 2 à 12 caractères, 1 à 40 élèves)
export const formulaireValide = ({ nom, prefixe, nombre }) => !!String(nom).trim() && /^[a-z0-9]{2,12}$/.test(prefixe) && Number(nombre) >= 1 && Number(nombre) <= 40;
// Adresse que le QR code ouvre (page de connexion, identifiant déjà rempli) : identique à celle des vraies fiches
export const adresseQr = (base, identifiant) => `${base}?sim=39&id=${encodeURIComponent(identifiant)}`;
