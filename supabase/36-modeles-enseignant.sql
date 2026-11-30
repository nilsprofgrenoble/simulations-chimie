-- ═══════════════════════════════════════════════════════════════════════════
--  36 — Modèles déposés par l'enseignant (grapheur, tableur, traitement de texte), comme un « document modèle » de Google Classroom
--  • Le professeur construit une fenêtre dans l'outil, puis la dépose comme modèle pour une ou plusieurs de ses classes (une ligne par classe).
--  • Chaque élève de la classe peut « obtenir sa copie » : une fenêtre à lui (il la modifie, la partage s'il veut), créée une seule fois par modèle.
--    Le professeur retrouve ces copies dans la fiche de l'élève (mêmes fonctions que le suivi du grapheur / tableur / texte).
--  • Modifier ou retirer un modèle ne change pas les copies déjà prises (celles-ci restent aux élèves).
--  • Aucun accès direct aux tables : tout passe par des fonctions qui vérifient les droits.
--  Prérequis : 34 et 35 déjà exécutés. Peut être relancé sans risque.
-- ═══════════════════════════════════════════════════════════════════════════
create table if not exists public.grapheur_modeles (
  id        uuid primary key default gen_random_uuid(),
  auteur    uuid not null references public.professeurs (user_id) on delete cascade,
  classe_id uuid not null references public.classes (id) on delete cascade,
  outil     text not null check (outil in ('grapheur', 'tableur', 'texte')),
  titre     text not null check (char_length(titre) between 1 and 60),
  consigne  text check (consigne is null or char_length(consigne) <= 600),
  etat      jsonb not null check (pg_column_size(etat) < 200000),
  cree_le   timestamptz not null default now()
);
create index if not exists grapheur_modeles_classe_idx on public.grapheur_modeles (classe_id, outil);
alter table public.grapheur_modeles enable row level security;
revoke all on public.grapheur_modeles from anon, authenticated;
grant all on public.grapheur_modeles to service_role;

alter table public.grapheur_espaces add column if not exists modele uuid references public.grapheur_modeles (id) on delete set null;
create unique index if not exists grapheur_espaces_modele_idx on public.grapheur_espaces (proprietaire, modele) where modele is not null;

-- Mes classes (propriétaire ou co-professeur) : pour choisir où déposer
create or replace function public.grapheur_mes_classes() returns table (id uuid, nom text)
language sql stable security definer set search_path = '' as $$
  select c.id, c.nom from public.classes c where public.est_prof() and public.prof_de_classe(c.id) order by c.nom;
$$;

-- Déposer un modèle dans une ou plusieurs classes ; renvoie le nombre de classes concernées
create or replace function public.grapheur_modele_deposer(p_outil text, p_titre text, p_consigne text, p_etat jsonb, p_classes uuid[]) returns integer
language plpgsql security definer set search_path = '' as $$
declare c uuid; n integer := 0;
begin
  if not public.est_prof() then raise exception 'Réservé aux professeurs.' using errcode = 'P0001'; end if;
  if p_outil not in ('grapheur', 'tableur', 'texte') then raise exception 'Outil inconnu.' using errcode = 'P0001'; end if;
  if p_classes is null or coalesce(array_length(p_classes, 1), 0) = 0 then raise exception 'Choisissez au moins une classe.' using errcode = 'P0001'; end if;
  foreach c in array p_classes loop
    if public.prof_de_classe(c) then
      insert into public.grapheur_modeles (auteur, classe_id, outil, titre, consigne, etat)
      values (auth.uid(), c, p_outil, left(coalesce(nullif(trim(p_titre), ''), 'Modèle'), 60), nullif(left(trim(coalesce(p_consigne, '')), 600), ''), p_etat);
      n := n + 1;
    end if;
  end loop;
  if n = 0 then raise exception 'Aucune de ces classes n''est la vôtre.' using errcode = 'P0001'; end if;
  return n;
end $$;

-- Modèles déposés dans mes classes (avec le nombre de copies déjà prises)
create or replace function public.grapheur_modeles_prof(p_outil text) returns table (id uuid, classe_id uuid, classe_nom text, titre text, consigne text, cree_le timestamptz, copies bigint, eleves bigint)
language sql stable security definer set search_path = '' as $$
  select m.id, m.classe_id, c.nom, m.titre, m.consigne, m.cree_le,
         (select count(*) from public.grapheur_espaces e where e.modele = m.id),
         (select count(*) from public.eleves el where el.classe_id = m.classe_id)
  from public.grapheur_modeles m join public.classes c on c.id = m.classe_id
  where public.est_prof() and m.outil = p_outil and public.prof_de_classe(m.classe_id)
  order by m.cree_le desc;
$$;

-- Retirer un modèle (les copies déjà prises restent aux élèves)
create or replace function public.grapheur_modele_retirer(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.grapheur_modeles m where m.id = p_id and public.est_prof() and public.prof_de_classe(m.classe_id);
$$;

-- Élève : modèles déposés dans ma classe (copie = identifiant de ma copie si je l'ai déjà prise)
create or replace function public.grapheur_modeles_recus(p_outil text) returns table (id uuid, titre text, consigne text, auteur text, cree_le timestamptz, copie uuid)
language sql stable security definer set search_path = '' as $$
  select m.id, m.titre, m.consigne, coalesce(p.nom, 'votre professeur'), m.cree_le,
         (select e.id from public.grapheur_espaces e where e.proprietaire = auth.uid() and e.modele = m.id)
  from public.grapheur_modeles m left join public.professeurs p on p.user_id = m.auteur
  where public.est_eleve() and m.classe_id = public.ma_classe() and m.outil = p_outil
  order by m.cree_le desc;
$$;

-- Élève : obtenir sa copie (créée une seule fois ; si elle existe déjà, on renvoie la même)
create or replace function public.grapheur_modele_prendre(p_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare m public.grapheur_modeles; existante uuid; nouvelle uuid;
begin
  if not public.est_eleve() then raise exception 'Réservé aux élèves connectés.' using errcode = 'P0001'; end if;
  select * into m from public.grapheur_modeles where id = p_id and classe_id = public.ma_classe();
  if m.id is null then raise exception 'Ce modèle n''est pas disponible.' using errcode = 'P0001'; end if;
  select id into existante from public.grapheur_espaces where proprietaire = auth.uid() and modele = m.id;
  if existante is not null then return existante; end if;
  if (select count(*) from public.grapheur_espaces where proprietaire = auth.uid() and cle is null) >= 40 then
    raise exception 'Vous avez trop de fenêtres : supprimez-en quelques-unes.' using errcode = 'P0001'; end if;
  insert into public.grapheur_espaces (proprietaire, titre, etat, outil, modele) values (auth.uid(), m.titre, m.etat, m.outil, m.id) returning id into nouvelle;
  return nouvelle;
end $$;
