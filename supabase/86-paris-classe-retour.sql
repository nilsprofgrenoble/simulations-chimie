-- Retour en arrière du script 86 : retire la lecture des paris de la classe. Aucune donnée n'est touchée
-- (les tracés restent dans la progression de chaque élève) ; le site affiche alors « momentanément indisponible » au professeur.
drop function if exists public.paris_classe(uuid, text, timestamptz);
drop function if exists public.pari_valide(jsonb);
