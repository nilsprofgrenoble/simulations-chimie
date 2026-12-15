// ═══════════════════════════════════════════════════════════════════════════
//  QUESTIONS EN DIRECT, CÔTÉ ÉLÈVE : statistiques pour les badges et titres portés dans la classe (script 70).
//  Tout est calculé par le serveur à partir des réponses déjà enregistrées ; si le script 70 n'est pas appliqué, ou hors connexion,
//  les hooks renvoient null et le site se comporte comme avant (pas de badge du direct, pas de titre).
// ═══════════════════════════════════════════════════════════════════════════
import { useState, useEffect } from 'react';
import { rest, useSession } from './serveur';

// Durée de validité d'une réponse du serveur gardée en mémoire (les titres changent seulement à la fin d'un direct)
const VALIDITE_MS = 5 * 60 * 1000;
const memoire = new Map();
async function lire(cle, appel) {
  const m = memoire.get(cle);
  if (m && Date.now() - m.t < VALIDITE_MS) return m.v;
  const v = await appel();
  memoire.set(cle, { t: Date.now(), v });
  return v;
}
export const oublierDirect = () => memoire.clear();

// { seances, sans_faute, victoires } de l'élève connecté (null tant que non chargé ou indisponible)
export function useStatsDirect(inactif = false) {
  const sess = useSession(), id = sess?.user?.id;
  const [stats, setStats] = useState(null);
  useEffect(() => {
    if (inactif || !id) return undefined;
    let vivant = true;
    lire(`stats|${id}`, () => rest('rpc/mes_stats_direct', { method: 'POST', corps: {} })).then(v => { if (vivant && v && typeof v === 'object') setStats(v); }).catch(() => {});
    return () => { vivant = false; };
  }, [id, inactif]);
  return stats;
}

// Titres du direct portés dans la classe : { laurier, lievre, tortue } → chacun « adj-nom » du pseudo, ou null
// (seuls les élèves qui montrent leur pseudo dans leur classe apparaissent : voir supabase/70). classeId : la classe affichée.
export const CLE_PSEUDO = (adj, nom) => `${adj}-${nom}`;
export function useTitresClasse(classeId, version = 0) {
  const sess = useSession(), id = sess?.user?.id;
  const [titres, setTitres] = useState(null);
  useEffect(() => {
    if (!id || !classeId) return undefined;
    let vivant = true;
    lire(`titres|${classeId}|${version}`, () => rest('rpc/titres_classe', { method: 'POST', corps: { c: classeId } })).then(v => {
      if (!vivant || !v || !Array.isArray(v.titres)) return;
      const t = { seance: v.seance, par: {}, de: {} };
      v.titres.forEach(x => { t.par[CLE_PSEUDO(x.adj, x.nom)] = x.titre; t.de[x.titre] = { adj: x.adj, nom: x.nom }; });
      setTitres(t);
    }).catch(() => {});
    return () => { vivant = false; };
  }, [id, classeId, version]);
  return titres;
}

// Les trois titres : dessin, nom, couleur et phrase d'aide (affichés par src/simulations/TitresDirect.jsx)
export const TITRES_DIRECT = {
  laurier: { pic: 'laurel', nom: 'Laurier', couleur: '#15803d', aide: 'a gagné le dernier direct de la classe' },
  lievre: { pic: 'hare', nom: 'Lièvre', couleur: '#c2410c', aide: 'le plus rapide parmi ceux qui répondent juste' },
  tortue: { pic: 'turtle', nom: 'Tortue', couleur: '#0f766e', aide: 'le plus juste parmi ceux qui prennent leur temps' },
};
export const ORDRE_TITRES = ['laurier', 'lievre', 'tortue'];
// Le titre d'une ligne de classement { adj, nom } : 'laurier' | 'lievre' | 'tortue' | undefined (titres = valeur de useTitresClasse)
export const titreDe = (titres, ligne) => (titres && ligne && ligne.adj !== null && ligne.adj !== undefined ? titres.par[CLE_PSEUDO(ligne.adj, ligne.nom)] : undefined);
