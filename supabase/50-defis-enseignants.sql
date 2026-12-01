-- ════════════════════════════════════════════════════════════════════════════════════
--  50 : DÉFIS ET PALIERS DES ENSEIGNANTS (01/12/2026). Sans risque, peut être relancé.
--  • public.prof_evenements : une ligne la PREMIÈRE fois qu'un enseignant fait une action qui ne laisse aucune trace
--    ailleurs (voir comme un élève, imprimer les fiches…). Aucune donnée d'élève. Pas d'accès direct : fonctions seulement.
--  • public.prof_evenement(a) : enregistre une action (liste fermée).
--  • public.prof_defis() : défis réussis par l'enseignant connecté {faits: [clés], bonus: n}. Calculé à partir des données
--    existantes (classes, devoirs, séances en direct, pseudos…) + des événements : les enseignants actuels ne repartent pas de zéro.
--    « bonus » = points des élèves (1 par élève actif sur 30 jours avec pseudo visible dans sa classe, 40 par classe au plus).
--  • public.defis_stats() : réservé à l'administrateur, nombre d'enseignants ayant réussi chaque action enregistrée.
-- ════════════════════════════════════════════════════════════════════════════════════
create table if not exists public.prof_evenements (
  prof_id uuid not null references public.professeurs(user_id) on delete cascade,
  action text not null,
  cree_le timestamptz not null default now(),
  primary key (prof_id, action)
);
alter table public.prof_evenements enable row level security;
revoke all on public.prof_evenements from anon, authenticated;

create or replace function public.prof_evenement(a text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_prof() then return; end if;
  if a is null or a not in ('voir_eleve', 'ouvrir_sim', 'imprimer_fiches', 'a_reprendre', 'direct_essai', 'direct_prepare', 'direct_classement', 'signalement') then
    raise exception 'action inconnue';
  end if;
  insert into public.prof_evenements (prof_id, action) values (auth.uid(), a) on conflict do nothing;
end $$;

create or replace function public.prof_defis() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  moi uuid := auth.uid();
  faits text[] := array['compte'];
  bonus int := 0;
begin
  if not public.est_prof() then return jsonb_build_object('faits', '[]'::jsonb, 'bonus', 0); end if;
  faits := faits || coalesce((select array_agg(action) from public.prof_evenements where prof_id = moi), '{}');

  if exists (select 1 from public.classes c where public.prof_de_classe(c.id)) then faits := array_append(faits, 'classe_creee'::text); end if;
  if exists (select 1 from public.classes c where public.prof_de_classe(c.id) and coalesce(array_length(c.chapitres, 1), 0) > 0) then faits := array_append(faits, 'chapitre'::text); end if;

  if exists (select 1 from public.devoirs d where public.prof_de_classe(d.classe_id))
     or exists (select 1 from public.cours_devoirs d where public.prof_de_classe(d.classe_id) and d.publie_le is not null and coalesce(array_length(d.cles, 1), 0) > 0)
    then faits := array_append(faits, 'devoir_sim'::text); end if;
  if exists (select 1 from public.eleves e join public.activites a on a.user_id = e.user_id where public.prof_de_classe(e.classe_id)) then faits := array_append(faits, 'eleve_connecte'::text); faits := array_append(faits, 'imprimer_fiches'::text); end if; -- un élève connecté a forcément reçu ses identifiants : « imprimer les fiches » est alors validé (les mots de passe ne se réaffichent pas)
  if exists (select 1 from public.direct_seances s where s.prof_id = moi and not s.preparee) then faits := array_append(faits, 'direct_lance'::text); end if;

  if exists (select 1 from public.classes c where public.prof_de_classe(c.id) and btrim(coalesce(c.etablissement, '')) <> '') then faits := array_append(faits, 'classement_public'::text); end if;
  if exists (select 1 from public.classes c where public.prof_de_classe(c.id) and c.vie_classe) then faits := array_append(faits, 'vie_classe'::text); end if;
  if exists (
    select 1 from public.classes c where public.prof_de_classe(c.id)
      and (select count(*) from public.pseudos p where p.classe_id = c.id and p.visible and not p.exclu)
          >= least(5, greatest(1, ceil((select count(*) from public.eleves e where e.classe_id = c.id) / 2.0)))
  ) then faits := array_append(faits, 'pseudos_classe'::text); end if;
  if exists (
    select 1 from public.classes c where public.prof_de_classe(c.id)
      and (select count(*) from public.eleves e where e.classe_id = c.id) > 0
      and 2 * (select count(distinct e.user_id) from public.eleves e join public.activites a on a.user_id = e.user_id
               where e.classe_id = c.id and a.maj > now() - interval '30 days')
          >= (select count(*) from public.eleves e where e.classe_id = c.id)
  ) then faits := array_append(faits, 'classe_active'::text); end if;

  if exists (select 1 from public.cours_devoirs d where public.prof_de_classe(d.classe_id) and d.publie_le is not null
             and exists (select 1 from public.cours_devoir_docs x where x.devoir = d.id and x.mode = 'copie')) then faits := array_append(faits, 'tp_rendre'::text); end if;
  if exists (select 1 from public.cours_devoirs d join public.cours_devoir_docs x on x.devoir = d.id
             where public.prof_de_classe(d.classe_id) and x.outil = 'texte' and x.mode = 'copie') then faits := array_append(faits, 'compte_rendu'::text); end if;
  if exists (select 1 from public.cours_rendus r join public.cours_devoirs d on d.id = r.devoir
             where public.prof_de_classe(d.classe_id) and r.retour_le is not null) then faits := array_append(faits, 'retour'::text); end if;
  if exists (select 1 from public.cours_groupes g join public.cours_devoirs d on d.id = g.devoir where public.prof_de_classe(d.classe_id)) then faits := array_append(faits, 'groupes'::text); end if;
  if exists (select 1 from public.cours_devoirs d join public.cours_devoir_docs x on x.devoir = d.id
             where public.prof_de_classe(d.classe_id) and x.outil in ('tableur', 'grapheur')) then faits := array_append(faits, 'devoir_donnees'::text); end if;
  if exists (select 1 from public.cours_devoirs d where public.prof_de_classe(d.classe_id) and d.publie_le is not null and coalesce(array_length(d.cibles, 1), 0) > 0) then faits := array_append(faits, 'devoir_cible'::text); end if;
  if exists (select 1 from public.classes_profs cp join public.classes c on c.id = cp.classe_id where c.prof_id = moi and cp.prof_id <> moi) then faits := array_append(faits, 'collegue'::text); end if;

  select coalesce(sum(least(40, n)), 0) into bonus from (
    select count(distinct p.user_id) as n
    from public.classes c
    join public.pseudos p on p.classe_id = c.id and p.visible and not p.exclu
    join public.activites a on a.user_id = p.user_id and a.maj > now() - interval '30 days'
    where public.prof_de_classe(c.id)
    group by c.id
  ) t;

  return jsonb_build_object('faits', to_jsonb((select array_agg(distinct f) from unnest(faits) f)), 'bonus', bonus);
end $$;

create or replace function public.defis_stats() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when public.est_admin() then coalesce((select jsonb_object_agg(action, n) from (select action, count(*) n from public.prof_evenements group by action) t), '{}'::jsonb) else '{}'::jsonb end;
$$;

revoke all on function public.prof_evenement(text), public.prof_defis(), public.defis_stats() from public, anon;
grant execute on function public.prof_evenement(text), public.prof_defis(), public.defis_stats() to authenticated;
