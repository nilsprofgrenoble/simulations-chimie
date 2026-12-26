-- 86 : les « paris dessinés » de toute une classe, superposés SANS AUCUN NOM sur l'écran du professeur (26/12/2026).
--
-- Un élève connecté qui dessine un pari (la courbe qu'il prévoit) a déjà son tracé dans son compte : table etats_parcours, clé « …-pari ».
-- Aucune table ni donnée nouvelle : une seule fonction de lecture. Les règles d'accès de etats_parcours ne changent pas
-- (un professeur ne peut toujours pas lire la progression d'un élève).
--
-- Ce que la fonction garantit :
--   • réservée aux professeurs de la classe (propriétaire ou co-professeur) ;
--   • seulement les clés qui finissent par « -pari » : aucun autre parcours n'est lisible par ce chemin ;
--   • aucun identifiant, pseudo ni heure dans la réponse ; les tracés sont rangés d'après leur seul contenu, donc leur ordre ne dit rien des élèves ;
--   • moins de 3 paris : seul le nombre est donné (un tracé isolé désignerait son auteur) ;
--   • seuls les tracés complets et bien formés (101 nombres) sont comptés.
-- « premier » = premier pari, gardé par le site quand la vraie courbe apparaît : c'est lui qui compte si l'élève recommence ensuite.
--
-- Prérequis : 09 et 12. Peut être relancé sans risque. Retour en arrière : 86-paris-classe-retour.sql.

create or replace function public.pari_valide(t jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select case when t is null or jsonb_typeof(t) <> 'array' then false
              when jsonb_array_length(t) <> 101 or pg_column_size(t) > 8000 then false
              else not exists (select 1 from jsonb_array_elements(t) e where jsonb_typeof(e) <> 'number') end;
$$;
revoke all on function public.pari_valide(jsonb) from public, anon, authenticated;

create or replace function public.paris_classe(p_classe uuid, p_cle text, p_depuis timestamptz default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare nb_eleves integer; nb_recus integer; liste jsonb;
begin
  if p_classe is null or not public.prof_de_classe(p_classe) then raise exception 'Réservé aux professeurs de la classe.' using errcode = 'P0001'; end if;
  if p_cle is null or p_cle !~ '^[a-z0-9-]{1,110}-pari$' then raise exception 'Ce parcours n''est pas un pari.' using errcode = 'P0001'; end if;
  select count(*) into nb_eleves from public.eleves where classe_id = p_classe;
  select count(*), coalesce(jsonb_agg(x.t order by x.t::text), '[]'::jsonb) into nb_recus, liste
  from (select case when public.pari_valide(p.etat -> 'premier') then p.etat -> 'premier' else p.etat -> 't' end as t
        from public.etats_parcours p join public.eleves e on e.user_id = p.user_id
        where e.classe_id = p_classe and p.cle = p_cle and (p_depuis is null or p.maj >= p_depuis)) x
  where public.pari_valide(x.t);
  return jsonb_build_object('eleves', nb_eleves, 'recus', nb_recus, 'traces', case when nb_recus >= 3 then liste else '[]'::jsonb end);
end $$;
revoke all on function public.paris_classe(uuid, text, timestamptz) from public, anon;
grant execute on function public.paris_classe(uuid, text, timestamptz) to authenticated;
