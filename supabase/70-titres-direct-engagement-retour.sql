-- Retour en arrière du script 70 : supprime les titres du direct, les statistiques de direct de l'élève et l'engagement de classe.
-- (Le site ignore ces fonctions si elles sont absentes : les titres, les badges du direct et le message au professeur disparaissent.)
drop function if exists public.engagement_classe(uuid);
drop function if exists public.mes_stats_direct();
drop function if exists public.titres_classe(uuid);
drop function if exists public.direct_titres_seance(uuid);
