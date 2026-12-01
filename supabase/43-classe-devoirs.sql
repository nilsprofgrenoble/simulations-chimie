-- ════════════════════════════════════════════════════════════════════════
--  43 · « MA CLASSE » À LA GOOGLE CLASSROOM : devoirs à plusieurs documents, un mode par document, élèves ciblés.
--  Un devoir (cours_devoirs) appartient à une classe ; tous les professeurs de la classe le gèrent.
--  Il contient des documents (cours_devoir_docs), chacun pris parmi les documents du professeur (Grapheur, Tableur, Texte),
--  avec un MODE :
--   • 'lecture' : l'élève ouvre le document du professeur, en lecture seule, TOUJOURS À JOUR (si le document du professeur
--                 a été supprimé, l'élève voit la version enregistrée au moment de la publication) ;
--   • 'copie'   : chaque élève a SA copie, créée quand il l'ouvre la première fois, à partir de la dernière version du document
--                 du professeur (le professeur peut donc corriger une coquille tant que l'élève n'a pas commencé) ;
--   • 'commun'  : un seul document, créé à la publication, que tous les élèves ciblés modifient ensemble (fusion existante).
--  Cibles : toute la classe (cibles = null) ou une liste d'élèves. Le devoir est un brouillon tant qu'il n'est pas publié.
--  Rendu : par devoir et par élève (cours_rendus) ; rendre verrouille ses copies ; le professeur répond (retour, niveau)
--  et peut renvoyer pour correction. Supprimer un devoir ou un document ne supprime JAMAIS le travail des élèves :
--  leurs copies deviennent des documents ordinaires de leur compte.
--  Aucun accès direct aux tables : tout passe par des fonctions qui vérifient les droits. Peut être relancé sans risque.
-- ════════════════════════════════════════════════════════════════════════

create table if not exists public.cours_devoirs (
  id        uuid primary key default gen_random_uuid(),
  classe_id uuid not null references public.classes (id) on delete cascade,
  auteur    uuid references auth.users (id) on delete set null,
  titre     text not null check (char_length(titre) between 1 and 120),
  consigne  text not null default '' check (char_length(consigne) <= 4000),
  echeance  timestamptz,
  cibles    uuid[],                          -- null : toute la classe
  publie_le timestamptz,                     -- null : brouillon (invisible des élèves)
  cree_le   timestamptz not null default now(),
  maj       timestamptz not null default now()
);
create index if not exists cours_devoirs_classe_idx on public.cours_devoirs (classe_id);

create table if not exists public.cours_devoir_docs (
  id      uuid primary key default gen_random_uuid(),
  devoir  uuid not null references public.cours_devoirs (id) on delete cascade,
  ordre   integer not null default 0,
  mode    text not null check (mode in ('lecture', 'copie', 'commun')),
  outil   text not null check (outil in ('grapheur', 'tableur', 'texte')),
  titre   text not null check (char_length(titre) between 1 and 60),
  source  uuid references public.grapheur_espaces (id) on delete set null,   -- document du professeur
  etat    jsonb not null default '{}'::jsonb,                                -- version enregistrée (secours si la source disparaît)
  commun  uuid references public.grapheur_espaces (id) on delete set null,   -- mode 'commun' : le document partagé
  cree_le timestamptz not null default now()
);
create index if not exists cours_devoir_docs_devoir_idx on public.cours_devoir_docs (devoir);
create index if not exists cours_devoir_docs_source_idx on public.cours_devoir_docs (source);

create table if not exists public.cours_rendus (
  devoir    uuid not null references public.cours_devoirs (id) on delete cascade,
  eleve     uuid not null references public.eleves (user_id) on delete cascade,
  rendu_le  timestamptz,
  retour    text check (retour is null or char_length(retour) <= 1000),
  niveau    text check (niveau is null or char_length(niveau) <= 20),
  retour_le timestamptz,
  primary key (devoir, eleve)
);

-- copies d'élèves ET document commun : liés au document du devoir
alter table public.grapheur_espaces add column if not exists devoir_doc uuid references public.cours_devoir_docs (id) on delete set null;
create index if not exists grapheur_espaces_devoir_doc_idx on public.grapheur_espaces (devoir_doc);

alter table public.cours_devoirs enable row level security;
alter table public.cours_devoir_docs enable row level security;
alter table public.cours_rendus enable row level security;
revoke all on public.cours_devoirs, public.cours_devoir_docs, public.cours_rendus from anon, authenticated;
grant all on public.cours_devoirs, public.cours_devoir_docs, public.cours_rendus to service_role;

-- ── Outils internes (non appelables depuis le site) ────────────────────────
-- élève ciblé par un devoir publié ?
create or replace function public.cours_cible(p_devoir uuid, p_eleve uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.cours_devoirs d join public.eleves e on e.classe_id = d.classe_id
                 where d.id = p_devoir and d.publie_le is not null and e.user_id = p_eleve and (d.cibles is null or p_eleve = any(d.cibles)));
$$;
-- élèves ciblés (publié ou non)
create or replace function public.cours_eleves_cibles(p_devoir uuid) returns setof uuid
language sql stable security definer set search_path = '' as $$
  select e.user_id from public.cours_devoirs d join public.eleves e on e.classe_id = d.classe_id
  where d.id = p_devoir and (d.cibles is null or e.user_id = any(d.cibles));
$$;
-- le professeur connecté gère-t-il ce devoir ?
create or replace function public.cours_prof_devoir(p_devoir uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.est_prof() and exists (select 1 from public.cours_devoirs d where d.id = p_devoir and public.prof_de_classe(d.classe_id));
$$;
-- documents communs : crée ceux qui manquent (devoir publié) et aligne les invités sur les élèves ciblés
create or replace function public.cours_sync_commun(p_devoir uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare x public.cours_devoir_docs; d public.cours_devoirs; e uuid; src jsonb;
begin
  select * into d from public.cours_devoirs where id = p_devoir;
  if d.id is null or d.publie_le is null then return; end if;
  for x in select * from public.cours_devoir_docs where devoir = p_devoir and mode = 'commun' loop
    if x.commun is null then
      select etat into src from public.grapheur_espaces where id = x.source;
      insert into public.grapheur_espaces (proprietaire, outil, titre, etat, devoir_doc)
      values (coalesce(d.auteur, (select prof_id from public.classes where id = d.classe_id)), x.outil, x.titre, coalesce(src, x.etat), x.id) returning id into e;
      update public.cours_devoir_docs set commun = e where id = x.id;
      x.commun := e;
    end if;
    delete from public.grapheur_invites where espace = x.commun and eleve not in (select public.cours_eleves_cibles(p_devoir));
    insert into public.grapheur_invites (espace, eleve) select x.commun, c from public.cours_eleves_cibles(p_devoir) c on conflict do nothing;
  end loop;
end $$;
-- cibles valides : null (toute la classe) ou élèves de la classe (au moins un)
create or replace function public.cours_cibles_ok(p_classe uuid, p_cibles uuid[]) returns uuid[]
language plpgsql stable security definer set search_path = '' as $$
declare r uuid[];
begin
  if p_cibles is null then return null; end if;
  select array_agg(distinct e.user_id) into r from public.eleves e where e.classe_id = p_classe and e.user_id = any(p_cibles);
  if r is null then raise exception 'Choisissez au moins un élève (ou toute la classe).' using errcode = 'P0001'; end if;
  return r;
end $$;
revoke all on function public.cours_cible(uuid, uuid), public.cours_eleves_cibles(uuid), public.cours_prof_devoir(uuid), public.cours_sync_commun(uuid), public.cours_cibles_ok(uuid, uuid[]) from public, anon, authenticated;

-- ── Professeur : devoirs ───────────────────────────────────────────────────
create or replace function public.cours_eleves_classe(p_classe uuid) returns table (eleve uuid, identifiant text)
language sql stable security definer set search_path = '' as $$
  select e.user_id, e.identifiant from public.eleves e where public.est_prof() and public.prof_de_classe(p_classe) and e.classe_id = p_classe order by e.identifiant;
$$;

create or replace function public.cours_devoir_creer(p_classe uuid, p_titre text, p_consigne text default '', p_echeance timestamptz default null, p_cibles uuid[] default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare t text := left(trim(coalesce(p_titre, '')), 120); r uuid;
begin
  if not (public.est_prof() and public.prof_de_classe(p_classe)) then raise exception 'Classe introuvable.' using errcode = 'P0001'; end if;
  if t = '' then raise exception 'Donnez un titre au devoir.' using errcode = 'P0001'; end if;
  if (select count(*) from public.cours_devoirs where classe_id = p_classe) >= 500 then raise exception 'Cette classe a déjà 500 devoirs.' using errcode = 'P0001'; end if;
  insert into public.cours_devoirs (classe_id, auteur, titre, consigne, echeance, cibles)
  values (p_classe, auth.uid(), t, left(coalesce(p_consigne, ''), 4000), p_echeance, public.cours_cibles_ok(p_classe, p_cibles)) returning id into r;
  return r;
end $$;

create or replace function public.cours_devoir_modifier(p_id uuid, p_titre text, p_consigne text, p_echeance timestamptz, p_cibles uuid[]) returns void
language plpgsql security definer set search_path = '' as $$
declare t text := left(trim(coalesce(p_titre, '')), 120); c uuid;
begin
  if not public.cours_prof_devoir(p_id) then raise exception 'Devoir introuvable.' using errcode = 'P0001'; end if;
  if t = '' then raise exception 'Donnez un titre au devoir.' using errcode = 'P0001'; end if;
  select classe_id into c from public.cours_devoirs where id = p_id;
  update public.cours_devoirs set titre = t, consigne = left(coalesce(p_consigne, ''), 4000), echeance = p_echeance,
         cibles = public.cours_cibles_ok(c, p_cibles), maj = now() where id = p_id;
  perform public.cours_sync_commun(p_id);
end $$;

-- Publier (ou repasser en brouillon : seulement si aucun élève n'a encore rien fait)
create or replace function public.cours_devoir_publier(p_id uuid, p_publier boolean default true) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.cours_prof_devoir(p_id) then raise exception 'Devoir introuvable.' using errcode = 'P0001'; end if;
  if p_publier then
    if not exists (select 1 from public.cours_devoir_docs where devoir = p_id) and (select consigne from public.cours_devoirs where id = p_id) = '' then
      raise exception 'Ajoutez une consigne ou au moins un document avant de publier.' using errcode = 'P0001'; end if;
    update public.cours_devoirs set publie_le = coalesce(publie_le, now()), maj = now() where id = p_id;
    -- version enregistrée de chaque document (secours si le professeur supprime le sien)
    update public.cours_devoir_docs x set etat = g.etat from public.grapheur_espaces g where x.devoir = p_id and g.id = x.source;
    perform public.cours_sync_commun(p_id);
  else
    if exists (select 1 from public.grapheur_espaces g join public.cours_devoir_docs x on x.id = g.devoir_doc where x.devoir = p_id and x.mode = 'copie')
       or exists (select 1 from public.cours_rendus where devoir = p_id) then
      raise exception 'Des élèves ont déjà commencé : le devoir ne peut plus redevenir un brouillon.' using errcode = 'P0001'; end if;
    update public.cours_devoirs set publie_le = null, maj = now() where id = p_id;
  end if;
end $$;

-- Supprimer un devoir : les copies des élèves et le document commun restent dans les comptes (documents ordinaires)
create or replace function public.cours_devoir_supprimer(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.cours_prof_devoir(p_id) then raise exception 'Devoir introuvable.' using errcode = 'P0001'; end if;
  update public.grapheur_espaces set rendu_le = null where devoir_doc in (select id from public.cours_devoir_docs where devoir = p_id);
  delete from public.cours_devoirs where id = p_id;
end $$;

-- Ajouter un de MES documents au devoir, avec un mode
create or replace function public.cours_doc_ajouter(p_devoir uuid, p_source uuid, p_mode text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare g public.grapheur_espaces; r uuid;
begin
  if not public.cours_prof_devoir(p_devoir) then raise exception 'Devoir introuvable.' using errcode = 'P0001'; end if;
  if p_mode not in ('lecture', 'copie', 'commun') then raise exception 'Mode inconnu.' using errcode = 'P0001'; end if;
  select * into g from public.grapheur_espaces where id = p_source and proprietaire = auth.uid() and modele is null and devoir_doc is null;
  if g.id is null then raise exception 'Document introuvable (seuls vos propres documents peuvent être ajoutés).' using errcode = 'P0001'; end if;
  if (select count(*) from public.cours_devoir_docs where devoir = p_devoir) >= 10 then raise exception 'Un devoir contient 10 documents au plus.' using errcode = 'P0001'; end if;
  insert into public.cours_devoir_docs (devoir, ordre, mode, outil, titre, source, etat)
  values (p_devoir, coalesce((select max(ordre) + 1 from public.cours_devoir_docs where devoir = p_devoir), 0), p_mode, g.outil, g.titre, g.id, g.etat)
  returning id into r;
  perform public.cours_sync_commun(p_devoir);
  update public.cours_devoirs set maj = now() where id = p_devoir;
  return r;
end $$;

-- Changer le mode d'un document : possible tant qu'aucun élève n'a de copie et que le document commun n'existe pas
create or replace function public.cours_doc_mode(p_doc uuid, p_mode text) returns void
language plpgsql security definer set search_path = '' as $$
declare x public.cours_devoir_docs;
begin
  select * into x from public.cours_devoir_docs where id = p_doc;
  if x.id is null or not public.cours_prof_devoir(x.devoir) then raise exception 'Document introuvable.' using errcode = 'P0001'; end if;
  if p_mode not in ('lecture', 'copie', 'commun') then raise exception 'Mode inconnu.' using errcode = 'P0001'; end if;
  if x.mode = p_mode then return; end if;
  if x.commun is not null or exists (select 1 from public.grapheur_espaces where devoir_doc = x.id) then
    raise exception 'Des élèves travaillent déjà sur ce document : retirez-le et ajoutez-le de nouveau pour changer de mode.' using errcode = 'P0001'; end if;
  update public.cours_devoir_docs set mode = p_mode where id = x.id;
  perform public.cours_sync_commun(x.devoir);
end $$;

-- Retirer un document du devoir (les copies des élèves restent dans leurs comptes)
create or replace function public.cours_doc_retirer(p_doc uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare x public.cours_devoir_docs;
begin
  select * into x from public.cours_devoir_docs where id = p_doc;
  if x.id is null or not public.cours_prof_devoir(x.devoir) then raise exception 'Document introuvable.' using errcode = 'P0001'; end if;
  update public.grapheur_espaces set rendu_le = null where devoir_doc = x.id;
  delete from public.cours_devoir_docs where id = x.id;
end $$;

-- Réordonner les documents (liste complète des identifiants, dans l'ordre voulu)
create or replace function public.cours_doc_ordre(p_devoir uuid, p_ids uuid[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.cours_prof_devoir(p_devoir) then raise exception 'Devoir introuvable.' using errcode = 'P0001'; end if;
  update public.cours_devoir_docs x set ordre = o.n from unnest(p_ids) with ordinality o(id, n) where x.devoir = p_devoir and x.id = o.id;
end $$;

-- Devoirs d'une classe (vue professeur) : chiffres pour les cartes
create or replace function public.cours_devoirs_prof(p_classe uuid) returns table (id uuid, titre text, consigne text, echeance timestamptz, publie_le timestamptz, cree_le timestamptz,
  auteur text, toute_classe boolean, eleves integer, rendus integer, corriges integer, docs jsonb)
language sql stable security definer set search_path = '' as $$
  select d.id, d.titre, d.consigne, d.echeance, d.publie_le, d.cree_le, coalesce(p.nom, '?'), d.cibles is null,
         (select count(*)::int from public.cours_eleves_cibles(d.id)),
         (select count(*)::int from public.cours_rendus r where r.devoir = d.id and r.rendu_le is not null and r.eleve in (select public.cours_eleves_cibles(d.id))),
         (select count(*)::int from public.cours_rendus r where r.devoir = d.id and r.retour_le is not null and r.eleve in (select public.cours_eleves_cibles(d.id))),
         coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'mode', x.mode, 'outil', x.outil, 'titre', x.titre) order by x.ordre) from public.cours_devoir_docs x where x.devoir = d.id), '[]'::jsonb)
  from public.cours_devoirs d left join public.professeurs p on p.user_id = d.auteur
  where public.est_prof() and public.prof_de_classe(p_classe) and d.classe_id = p_classe
  order by coalesce(d.publie_le, d.cree_le) desc;
$$;

-- Fiche complète d'un devoir (vue professeur) : documents + élèves ciblés avec, pour chacun, ses copies et son rendu
create or replace function public.cours_devoir_detail(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare d public.cours_devoirs;
begin
  if not public.cours_prof_devoir(p_id) then return null; end if;
  select * into d from public.cours_devoirs where id = p_id;
  return jsonb_build_object(
    'id', d.id, 'classe', d.classe_id, 'titre', d.titre, 'consigne', d.consigne, 'echeance', d.echeance, 'cibles', to_jsonb(d.cibles),
    'publie_le', d.publie_le, 'cree_le', d.cree_le,
    'docs', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'mode', x.mode, 'outil', x.outil, 'titre', x.titre, 'source', x.source,
                        'source_existe', x.source is not null, 'commun', x.commun) order by x.ordre) from public.cours_devoir_docs x where x.devoir = d.id), '[]'::jsonb),
    'eleves', coalesce((select jsonb_agg(jsonb_build_object('eleve', e.user_id, 'identifiant', e.identifiant,
                        'rendu_le', r.rendu_le, 'retour', r.retour, 'niveau', r.niveau, 'retour_le', r.retour_le,
                        'copies', coalesce((select jsonb_object_agg(g.devoir_doc, jsonb_build_object('id', g.id, 'version', g.version, 'maj', g.maj))
                                            from public.grapheur_espaces g join public.cours_devoir_docs x on x.id = g.devoir_doc
                                            where x.devoir = d.id and x.mode = 'copie' and g.proprietaire = e.user_id), '{}'::jsonb))
                        order by e.identifiant)
                       from public.eleves e left join public.cours_rendus r on r.devoir = d.id and r.eleve = e.user_id
                       where e.user_id in (select public.cours_eleves_cibles(d.id))), '[]'::jsonb));
end $$;

-- Réponse du professeur à un élève (retour, niveau) ; « renvoyer » rouvre ses copies pour correction
create or replace function public.cours_retour(p_devoir uuid, p_eleve uuid, p_retour text, p_niveau text, p_renvoyer boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.cours_prof_devoir(p_devoir) or p_eleve not in (select public.cours_eleves_cibles(p_devoir)) then
    raise exception 'Élève introuvable pour ce devoir.' using errcode = 'P0001'; end if;
  insert into public.cours_rendus (devoir, eleve) values (p_devoir, p_eleve) on conflict do nothing;
  update public.cours_rendus set retour = nullif(left(trim(coalesce(p_retour, '')), 1000), ''), niveau = nullif(left(trim(coalesce(p_niveau, '')), 20), ''),
         retour_le = clock_timestamp(), rendu_le = case when p_renvoyer then null else rendu_le end
   where devoir = p_devoir and eleve = p_eleve;
  if p_renvoyer then
    update public.grapheur_espaces set rendu_le = null where proprietaire = p_eleve and devoir_doc in (select id from public.cours_devoir_docs where devoir = p_devoir);
  end if;
end $$;

-- ── Élève ──────────────────────────────────────────────────────────────────
-- Mes devoirs publiés (toutes matières confondues) avec mes documents et mon rendu
create or replace function public.cours_devoirs_eleve() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', d.id, 'titre', d.titre, 'consigne', d.consigne, 'echeance', d.echeance, 'publie_le', d.publie_le, 'auteur', coalesce(p.nom, 'votre professeur'),
           'rendu_le', r.rendu_le, 'retour', r.retour, 'niveau', r.niveau, 'retour_le', r.retour_le,
           'docs', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'mode', x.mode, 'outil', x.outil, 'titre', x.titre,
                              'copie', (select g.id from public.grapheur_espaces g where g.devoir_doc = x.id and g.proprietaire = auth.uid() and x.mode = 'copie' limit 1),
                              'commence', exists (select 1 from public.grapheur_espaces g where g.devoir_doc = x.id and g.proprietaire = auth.uid() and x.mode = 'copie' and g.version > 1))
                              order by x.ordre) from public.cours_devoir_docs x where x.devoir = d.id), '[]'::jsonb))
           order by d.echeance nulls last, d.publie_le desc), '[]'::jsonb)
  from public.cours_devoirs d left join public.professeurs p on p.user_id = d.auteur
  left join public.cours_rendus r on r.devoir = d.id and r.eleve = auth.uid()
  where public.est_eleve() and public.cours_cible(d.id, auth.uid());
$$;

-- Ouvrir un document d'un devoir : renvoie l'identifiant à ouvrir dans l'outil (et crée ma copie si besoin)
--  { espace, mode, lecture_seule } ; si la source d'un document « lecture » a disparu : { espace: null, etat } (version enregistrée)
create or replace function public.cours_doc_ouvrir(p_doc uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare x public.cours_devoir_docs; d public.cours_devoirs; c uuid; src jsonb;
begin
  select * into x from public.cours_devoir_docs where id = p_doc;
  if x.id is null then raise exception 'Document introuvable.' using errcode = 'P0001'; end if;
  select * into d from public.cours_devoirs where id = x.devoir;
  if public.cours_prof_devoir(d.id) then   -- le professeur : son document (ou le document commun)
    return jsonb_build_object('espace', coalesce(case when x.mode = 'commun' then x.commun end, x.source), 'mode', x.mode, 'lecture_seule', false,
                              'etat', case when x.source is null and x.commun is null then x.etat end);
  end if;
  if not (public.est_eleve() and public.cours_cible(d.id, auth.uid())) then raise exception 'Document introuvable.' using errcode = 'P0001'; end if;
  if x.mode = 'lecture' then
    return jsonb_build_object('espace', x.source, 'mode', 'lecture', 'lecture_seule', true, 'titre', x.titre, 'outil', x.outil,
                              'etat', case when x.source is null then x.etat end);
  elsif x.mode = 'commun' then
    perform public.cours_sync_commun(d.id);
    select commun into c from public.cours_devoir_docs where id = x.id;
    return jsonb_build_object('espace', c, 'mode', 'commun', 'lecture_seule', false);
  end if;
  select id into c from public.grapheur_espaces where devoir_doc = x.id and proprietaire = auth.uid();
  if c is null then
    select etat into src from public.grapheur_espaces where id = x.source;
    insert into public.grapheur_espaces (proprietaire, outil, titre, etat, devoir_doc, rendu_le)
    values (auth.uid(), x.outil, x.titre, coalesce(src, x.etat), x.id,
            (select rendu_le from public.cours_rendus where devoir = d.id and eleve = auth.uid())) returning id into c;
  end if;
  return jsonb_build_object('espace', c, 'mode', 'copie', 'lecture_seule', false);
end $$;

-- Rendre (ou annuler le rendu) : verrouille / rouvre mes copies de ce devoir
create or replace function public.cours_rendre(p_devoir uuid, p_rendre boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.cours_rendus;
begin
  if not (public.est_eleve() and public.cours_cible(p_devoir, auth.uid())) then raise exception 'Devoir introuvable.' using errcode = 'P0001'; end if;
  insert into public.cours_rendus (devoir, eleve) values (p_devoir, auth.uid()) on conflict do nothing;
  select * into r from public.cours_rendus where devoir = p_devoir and eleve = auth.uid() for update;
  if p_rendre then
    update public.cours_rendus set rendu_le = clock_timestamp() where devoir = p_devoir and eleve = auth.uid();
    update public.grapheur_espaces set rendu_le = clock_timestamp() where proprietaire = auth.uid() and devoir_doc in (select id from public.cours_devoir_docs where devoir = p_devoir);
  else
    if r.rendu_le is not null and r.retour_le is not null and r.retour_le >= r.rendu_le then
      raise exception 'Votre professeur a déjà répondu : le rendu ne peut plus être annulé.' using errcode = 'P0001'; end if;
    update public.cours_rendus set rendu_le = null where devoir = p_devoir and eleve = auth.uid();
    update public.grapheur_espaces set rendu_le = null where proprietaire = auth.uid() and devoir_doc in (select id from public.cours_devoir_docs where devoir = p_devoir);
  end if;
end $$;

-- ── Fonctions existantes adaptées ──────────────────────────────────────────
-- Lire un document : + lecture seule d'un document de devoir ; + professeur de la classe pour les documents d'un devoir ; + informations du devoir
create or replace function public.grapheur_lire(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g public.grapheur_espaces; ident text; mem text[]; m public.grapheur_modeles; lecture boolean := false; x public.cours_devoir_docs; d public.cours_devoirs; r public.cours_rendus; cours jsonb;
begin
  select * into g from public.grapheur_espaces where id = p_id;
  if g.id is null then return null; end if;
  if not (g.proprietaire = auth.uid()
          or exists (select 1 from public.grapheur_invites where espace = g.id and eleve = auth.uid())
          or public.prof_de_eleve(g.proprietaire)
          or exists (select 1 from public.cours_devoir_docs y where (y.source = g.id or y.commun = g.id) and public.cours_prof_devoir(y.devoir))) then
    if public.est_eleve() and exists (select 1 from public.cours_devoir_docs y where y.source = g.id and y.mode = 'lecture' and public.cours_cible(y.devoir, auth.uid())) then
      lecture := true;
    else return null; end if;
  end if;
  select coalesce((select identifiant from public.eleves where user_id = g.proprietaire), (select nom from public.professeurs where user_id = g.proprietaire)) into ident;
  select coalesce(array_agg(ie.identifiant order by ie.identifiant), '{}') into mem
    from public.grapheur_invites i join public.eleves ie on ie.user_id = i.eleve where i.espace = g.id;
  if g.modele is not null then select * into m from public.grapheur_modeles where id = g.modele; end if;
  if g.devoir_doc is not null then
    select * into x from public.cours_devoir_docs where id = g.devoir_doc;
    select * into d from public.cours_devoirs where id = x.devoir;
    select * into r from public.cours_rendus where devoir = d.id and eleve = case when x.mode = 'copie' then g.proprietaire else auth.uid() end;
    cours := jsonb_build_object('devoir', d.id, 'doc', x.id, 'mode', x.mode, 'titre', d.titre, 'consigne', d.consigne, 'echeance', d.echeance,
                               'rendu_le', r.rendu_le, 'retour', r.retour, 'niveau', r.niveau, 'retour_le', r.retour_le, 'remarques', g.remarques);
  end if;
  return jsonb_build_object('id', g.id, 'titre', g.titre, 'principal', g.cle is not null, 'etat', g.etat, 'version', g.version, 'maj', g.maj,
                            'proprietaire', ident, 'membres', case when lecture then '[]'::jsonb else to_jsonb(mem) end, 'moi_proprio', g.proprietaire = auth.uid(),
                            'lecture_seule', lecture, 'cours', cours,
                            'devoir', case when g.modele is null then null else jsonb_build_object('modele', g.modele, 'consigne', m.consigne, 'echeance', m.echeance,
                                        'rendu_le', g.rendu_le, 'retour', g.retour, 'niveau', g.niveau, 'retour_le', g.retour_le, 'remarques', g.remarques) end);
end $$;

-- Mes documents : les copies de devoirs et documents communs sont marqués « devoir » (ils ont leur rubrique)
create or replace function public.grapheur_documents(p_outil text) returns table (id uuid, titre text, proprietaire text, moi_proprio boolean, membres text[], maj timestamptz, devoir boolean, rendu_le timestamptz, dossier uuid)
language sql stable security definer set search_path = '' as $$
  select g.id, g.titre, coalesce(el.identifiant, pr.nom, '?'), (g.proprietaire = auth.uid()),
         coalesce((select array_agg(ie.identifiant order by ie.identifiant) from public.grapheur_invites i join public.eleves ie on ie.user_id = i.eleve where i.espace = g.id), '{}'),
         g.maj, (g.modele is not null or g.devoir_doc is not null), g.rendu_le, case when g.proprietaire = auth.uid() then g.dossier else null end
  from public.grapheur_espaces g
  left join public.eleves el on el.user_id = g.proprietaire left join public.professeurs pr on pr.user_id = g.proprietaire
  where (public.est_eleve() or public.est_prof()) and g.outil = p_outil
    and (g.proprietaire = auth.uid() or exists (select 1 from public.grapheur_invites i where i.espace = g.id and i.eleve = auth.uid()))
  order by g.maj desc;
$$;

-- Créer : la limite de 30 ne compte que les documents ordinaires
create or replace function public.grapheur_creer(p_titre text, p_etat jsonb, p_outil text default 'grapheur') returns uuid
language plpgsql security definer set search_path = '' as $$
declare nouvel uuid;
begin
  if not (public.est_eleve() or public.est_prof()) then raise exception 'Réservé aux comptes connectés.' using errcode = 'P0001'; end if;
  if p_outil not in ('grapheur', 'tableur', 'texte') then raise exception 'Outil inconnu.' using errcode = 'P0001'; end if;
  if (select count(*) from public.grapheur_espaces where proprietaire = auth.uid() and cle is null and modele is null and devoir_doc is null and outil = p_outil) >= 30 then
    raise exception 'Vous avez déjà 30 documents dans cet outil : supprimez-en quelques-uns.' using errcode = 'P0001'; end if;
  insert into public.grapheur_espaces (proprietaire, titre, etat, outil)
  values (auth.uid(), left(coalesce(nullif(trim(p_titre), ''), 'Sans titre'), 60), p_etat, p_outil) returning id into nouvel;
  return nouvel;
end $$;

-- Document ouvert par défaut : jamais une copie de devoir ni un document commun
create or replace function public.grapheur_doc_assurer(p_outil text, p_etat jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare r uuid;
begin
  if not (public.est_eleve() or public.est_prof()) then raise exception 'Réservé aux comptes connectés.' using errcode = 'P0001'; end if;
  if p_outil not in ('grapheur', 'tableur', 'texte') then raise exception 'Outil inconnu.' using errcode = 'P0001'; end if;
  update public.grapheur_espaces set cle = null where proprietaire = auth.uid() and outil = p_outil and cle is not null;
  select g.id into r from public.grapheur_espaces g where g.proprietaire = auth.uid() and g.outil = p_outil and g.modele is null and g.devoir_doc is null order by g.maj desc limit 1;
  if r is null then
    insert into public.grapheur_espaces (proprietaire, outil, titre, etat)
    values (auth.uid(), p_outil, case p_outil when 'tableur' then 'Mon tableur' when 'texte' then 'Mon document' else 'Mon grapheur' end, coalesce(p_etat, '{}'::jsonb)) returning id into r;
  end if;
  return r;
end $$;

-- Renommer : pas une copie de devoir ni un document commun (leur nom est celui du devoir)
create or replace function public.grapheur_renommer(p_id uuid, p_titre text) returns void
language plpgsql security definer set search_path = '' as $$
declare t text := left(trim(coalesce(p_titre, '')), 60);
begin
  if t = '' then raise exception 'Le nom ne peut pas être vide.' using errcode = 'P0001'; end if;
  update public.grapheur_espaces set titre = t where id = p_id and proprietaire = auth.uid() and modele is null and devoir_doc is null;
  if not found then raise exception 'Document introuvable (ou document de devoir : son nom ne change pas).' using errcode = 'P0001'; end if;
end $$;

-- Inviter : pas sur une copie de devoir ni sur un document commun
create or replace function public.grapheur_inviter(p_id uuid, p_identifiant text) returns void
language plpgsql security definer set search_path = '' as $$
declare cible uuid;
begin
  if not exists (select 1 from public.grapheur_espaces where id = p_id and proprietaire = auth.uid() and cle is null and devoir_doc is null) then
    raise exception 'Seul le propriétaire de la fenêtre peut inviter (et pas sur un document de devoir).' using errcode = 'P0001'; end if;
  select user_id into cible from public.eleves
    where identifiant = lower(trim(p_identifiant)) and classe_id = public.ma_classe() and user_id <> auth.uid();
  if cible is null then raise exception 'Cet identifiant n''est pas celui d''un camarade de votre classe.' using errcode = 'P0001'; end if;
  if (select count(*) from public.grapheur_invites where espace = p_id) >= 4 then
    raise exception 'Une fenêtre partagée accueille 4 invités au plus.' using errcode = 'P0001'; end if;
  insert into public.grapheur_invites (espace, eleve) values (p_id, cible) on conflict do nothing;
end $$;

-- Quitter / retirer : un élève ne quitte pas le document commun d'un devoir (le professeur gère les élèves ciblés)
create or replace function public.grapheur_retirer(p_id uuid, p_identifiant text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.grapheur_espaces where id = p_id and devoir_doc is not null) then
    raise exception 'Document commun d''un devoir : c''est le professeur qui choisit les élèves.' using errcode = 'P0001'; end if;
  if exists (select 1 from public.grapheur_espaces where id = p_id and proprietaire = auth.uid()) and p_identifiant is not null then
    delete from public.grapheur_invites where espace = p_id and eleve = (select user_id from public.eleves where identifiant = lower(trim(p_identifiant)));
  else
    delete from public.grapheur_invites where espace = p_id and eleve = auth.uid();
  end if;
end $$;

-- Remarques du professeur : aussi sur les copies des nouveaux devoirs
create or replace function public.grapheur_remarque_ajouter(p_copie uuid, p_ancre text, p_texte text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g public.grapheur_espaces; r jsonb;
begin
  select * into g from public.grapheur_espaces where id = p_copie for update;
  if g.id is null or (g.modele is null and g.devoir_doc is null) or not public.prof_de_eleve(g.proprietaire) then raise exception 'Copie introuvable.' using errcode = 'P0001'; end if;
  if nullif(trim(coalesce(p_texte, '')), '') is null then raise exception 'La remarque est vide.' using errcode = 'P0001'; end if;
  if jsonb_array_length(g.remarques) >= 40 then raise exception 'Au plus 40 remarques par copie.' using errcode = 'P0001'; end if;
  r := jsonb_build_object('id', left(replace(gen_random_uuid()::text, '-', ''), 8), 'ancre', left(trim(coalesce(p_ancre, '')), 40),
                          't', left(trim(p_texte), 300), 'le', to_jsonb(clock_timestamp()));
  update public.grapheur_espaces set remarques = remarques || jsonb_build_array(r) where id = g.id;
  return r;
end $$;
create or replace function public.grapheur_remarque_retirer(p_copie uuid, p_id text) returns void
language plpgsql security definer set search_path = '' as $$
declare g public.grapheur_espaces;
begin
  select * into g from public.grapheur_espaces where id = p_copie for update;
  if g.id is null or (g.modele is null and g.devoir_doc is null) or not public.prof_de_eleve(g.proprietaire) then raise exception 'Copie introuvable.' using errcode = 'P0001'; end if;
  update public.grapheur_espaces set remarques = coalesce((select jsonb_agg(x) from jsonb_array_elements(g.remarques) x where x->>'id' <> p_id), '[]'::jsonb) where id = g.id;
end $$;

-- ── Droits ─────────────────────────────────────────────────────────────────
revoke all on function public.cours_eleves_classe(uuid), public.cours_devoir_creer(uuid, text, text, timestamptz, uuid[]), public.cours_devoir_modifier(uuid, text, text, timestamptz, uuid[]),
  public.cours_devoir_publier(uuid, boolean), public.cours_devoir_supprimer(uuid), public.cours_doc_ajouter(uuid, uuid, text), public.cours_doc_mode(uuid, text),
  public.cours_doc_retirer(uuid), public.cours_doc_ordre(uuid, uuid[]), public.cours_devoirs_prof(uuid), public.cours_devoir_detail(uuid),
  public.cours_retour(uuid, uuid, text, text, boolean), public.cours_devoirs_eleve(), public.cours_doc_ouvrir(uuid), public.cours_rendre(uuid, boolean),
  public.grapheur_lire(uuid), public.grapheur_documents(text), public.grapheur_creer(text, jsonb, text), public.grapheur_doc_assurer(text, jsonb),
  public.grapheur_renommer(uuid, text), public.grapheur_inviter(uuid, text), public.grapheur_retirer(uuid, text),
  public.grapheur_remarque_ajouter(uuid, text, text), public.grapheur_remarque_retirer(uuid, text) from public, anon;
grant execute on function public.cours_eleves_classe(uuid), public.cours_devoir_creer(uuid, text, text, timestamptz, uuid[]), public.cours_devoir_modifier(uuid, text, text, timestamptz, uuid[]),
  public.cours_devoir_publier(uuid, boolean), public.cours_devoir_supprimer(uuid), public.cours_doc_ajouter(uuid, uuid, text), public.cours_doc_mode(uuid, text),
  public.cours_doc_retirer(uuid), public.cours_doc_ordre(uuid, uuid[]), public.cours_devoirs_prof(uuid), public.cours_devoir_detail(uuid),
  public.cours_retour(uuid, uuid, text, text, boolean), public.cours_devoirs_eleve(), public.cours_doc_ouvrir(uuid), public.cours_rendre(uuid, boolean),
  public.grapheur_lire(uuid), public.grapheur_documents(text), public.grapheur_creer(text, jsonb, text), public.grapheur_doc_assurer(text, jsonb),
  public.grapheur_renommer(uuid, text), public.grapheur_inviter(uuid, text), public.grapheur_retirer(uuid, text),
  public.grapheur_remarque_ajouter(uuid, text, text), public.grapheur_remarque_retirer(uuid, text) to authenticated;
