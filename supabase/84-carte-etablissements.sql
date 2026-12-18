-- Carte publique des établissements qui utilisent le site (18/12/2026).
-- Ne renvoie QUE : nom, commune, position d'un établissement de l'annuaire (script 83). Aucun chiffre, aucune classe, aucun professeur, aucun élève.
-- Un établissement y figure si une de ses classes (rattachée à l'annuaire) a eu de l'activité d'élève depuis le 1er septembre de l'année scolaire en cours
-- (une classe de test sans élève actif n'y laisse donc pas de trace) et s'il n'est pas masqué.
-- Retrait sur demande d'un établissement : update public.etablissements set masque = true where uai = '…';
alter table public.etablissements add column if not exists masque boolean not null default false;

create or replace function public.etablissements_carte()
 returns table (nom text, commune text, latitude double precision, longitude double precision)
 language sql stable security definer set search_path to ''
as $$
  select e.nom, e.commune, e.latitude, e.longitude
  from public.etablissements e
  where not e.masque
    and exists (
      select 1 from public.classes c
      join public.eleves el on el.classe_id = c.id
      join public.activites a on a.user_id = el.user_id
      where c.etablissement_uai = e.uai
        and a.maj >= make_date(extract(year from (now() - interval '8 months'))::int, 9, 1)
    )
  order by e.nom
$$;
revoke all on function public.etablissements_carte() from public;
grant execute on function public.etablissements_carte() to anon, authenticated;
