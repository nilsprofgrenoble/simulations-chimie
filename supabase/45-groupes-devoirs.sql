-- 45 : binômes / trinômes dans les devoirs de « Ma classe ».
-- Un groupe (2 à 5 élèves, défini PAR DEVOIR) partage UNE copie par document en mode « copie » : la copie appartient à un membre et les autres y sont
-- invités (même mécanisme que les fenêtres partagées). Le rendu et le retour du professeur sont communs au groupe ; le niveau reste individuel.
-- Le professeur peut former ou défaire les groupes à tout moment (cours_groupes_definir) : les copies déjà commencées sont fusionnées (la copie
-- gardée est choisie), les autres deviennent des documents ordinaires « (ancienne copie individuelle) » consultables par le groupe.

create table if not exists public.cours_groupes (
  devoir uuid not null references public.cours_devoirs(id) on delete cascade,
  eleve uuid not null,
  groupe uuid not null,
  primary key (devoir, eleve)
);
create index if not exists cours_groupes_groupe_idx on public.cours_groupes (devoir, groupe);
alter table public.cours_groupes enable row level security;   -- aucun accès direct : tout passe par les fonctions ci-dessous

-- Outils internes (jamais appelés depuis le site)
create or replace function public.cours_membres(p_devoir uuid, p_eleve uuid) returns setof uuid
 language sql stable security definer set search_path to ''
as $$
  select p_eleve
  union
  select g2.eleve from public.cours_groupes g1 join public.cours_groupes g2 on g2.devoir = g1.devoir and g2.groupe = g1.groupe
  where g1.devoir = p_devoir and g1.eleve = p_eleve;
$$;
create or replace function public.cours_espace_copie(p_doc uuid, p_eleve uuid) returns uuid
 language sql stable security definer set search_path to ''
as $$
  select g.id from public.grapheur_espaces g
  where g.devoir_doc = p_doc and (g.proprietaire = p_eleve or exists (select 1 from public.grapheur_invites i where i.espace = g.id and i.eleve = p_eleve))
  order by (g.proprietaire = p_eleve) desc, g.maj desc limit 1;
$$;
revoke execute on function public.cours_membres(uuid, uuid), public.cours_espace_copie(uuid, uuid) from public, anon, authenticated;

-- Professeur : définit les groupes d'un devoir. p_groupes = [[eleve, eleve], [eleve, eleve, eleve]…] (les élèves absents travaillent seuls) ;
-- p_gardes = [eleve…] : pour un groupe dont plusieurs membres ont déjà une copie, le membre dont la copie est gardée.
create or replace function public.cours_groupes_definir(p_devoir uuid, p_groupes jsonb, p_gardes jsonb default '[]'::jsonb)
 returns jsonb
 language plpgsql security definer set search_path to ''
as $function$
declare d public.cours_devoirs; g jsonb; ids uuid[]; gid uuid; x public.cours_devoir_docs; e uuid; m uuid;
        P public.grapheur_espaces; Q public.grapheur_espaces; gardes uuid[] := '{}'; fusions int := 0; separees int := 0; n int; nb int := 0; gm uuid; go_ uuid;
begin
  if not public.cours_prof_devoir(p_devoir) then raise exception 'Devoir introuvable.' using errcode = 'P0001'; end if;
  select * into d from public.cours_devoirs where id = p_devoir;
  if jsonb_typeof(coalesce(p_groupes, '[]'::jsonb)) <> 'array' then raise exception 'Groupes invalides.' using errcode = 'P0001'; end if;
  if jsonb_typeof(coalesce(p_gardes, '[]'::jsonb)) = 'array' then
    select coalesce(array_agg(v::uuid), '{}') into gardes from jsonb_array_elements_text(coalesce(p_gardes, '[]'::jsonb)) v;
  end if;

  drop table if exists pg_temp.cours_nouv; drop table if exists pg_temp.cours_chg;
  create temp table cours_nouv (eleve uuid primary key, groupe uuid not null) on commit drop;
  for g in select * from jsonb_array_elements(coalesce(p_groupes, '[]'::jsonb)) loop
    select array_agg(distinct v::uuid) into ids from jsonb_array_elements_text(g) v;
    if ids is null or cardinality(ids) < 2 then continue; end if;
    if cardinality(ids) > 5 then raise exception 'Un groupe compte 5 élèves au plus.' using errcode = 'P0001'; end if;
    if exists (select 1 from unnest(ids) u where u not in (select public.cours_eleves_cibles(p_devoir))) then
      raise exception 'Un élève du groupe n''est pas concerné par ce devoir.' using errcode = 'P0001'; end if;
    gid := gen_random_uuid();
    begin
      insert into pg_temp.cours_nouv (eleve, groupe) select u, gid from unnest(ids) u;
    exception when unique_violation then raise exception 'Un élève ne peut être que dans un seul groupe.' using errcode = 'P0001'; end;
    nb := nb + 1;
  end loop;

  -- élèves dont le groupe change (ensemble des membres différent avant / après)
  create temp table cours_chg on commit drop as
  select t.e as eleve from (select public.cours_eleves_cibles(p_devoir) as e) t
  where coalesce((select array_agg(o2.eleve order by o2.eleve) from public.cours_groupes o1 join public.cours_groupes o2 on o2.devoir = o1.devoir and o2.groupe = o1.groupe
                   where o1.devoir = p_devoir and o1.eleve = t.e), '{}')
        is distinct from
        coalesce((select array_agg(n2.eleve order by n2.eleve) from pg_temp.cours_nouv n1 join pg_temp.cours_nouv n2 on n2.groupe = n1.groupe where n1.eleve = t.e), '{}');

  if exists (select 1 from public.cours_rendus r where r.devoir = p_devoir and r.rendu_le is not null and r.eleve in (select eleve from pg_temp.cours_chg)) then
    raise exception 'Un élève concerné a déjà rendu le devoir : renvoyez-le d''abord pour correction (ou attendez), puis modifiez les groupes.' using errcode = 'P0001'; end if;

  if d.publie_le is not null then
    for x in select * from public.cours_devoir_docs where devoir = p_devoir and mode = 'copie' loop
      -- (a) un élève qui quitte un groupe repart avec une copie à lui (sur le travail du groupe)
      for P in select * from public.grapheur_espaces where devoir_doc = x.id and exists (select 1 from public.grapheur_invites i where i.espace = id) loop
        for m in select i.eleve from public.grapheur_invites i where i.espace = P.id loop
          gm := (select groupe from pg_temp.cours_nouv where eleve = m); go_ := (select groupe from pg_temp.cours_nouv where eleve = P.proprietaire);
          if m in (select eleve from pg_temp.cours_chg) and (gm is null or go_ is null or gm <> go_) then
            insert into public.grapheur_espaces (proprietaire, outil, titre, etat, devoir_doc, remarques, version) values (m, P.outil, P.titre, P.etat, x.id, P.remarques, P.version);
            delete from public.grapheur_invites where espace = P.id and eleve = m;
            separees := separees + 1;
          end if;
        end loop;
      end loop;
      -- (b) groupes nouveaux ou modifiés : une seule copie par groupe
      for gid in select distinct n.groupe from pg_temp.cours_nouv n where n.eleve in (select eleve from pg_temp.cours_chg) loop
        select array_agg(eleve) into ids from pg_temp.cours_nouv where groupe = gid;
        select * into P from public.grapheur_espaces s
          where s.devoir_doc = x.id and s.proprietaire = any(ids)
          order by (s.proprietaire = any(gardes)) desc,
                   (select count(*) from public.grapheur_invites i where i.espace = s.id and i.eleve = any(ids)) desc,
                   s.maj desc limit 1;
        if P.id is null then continue; end if;   -- personne n'a commencé : la copie du groupe sera créée à la première ouverture
        for Q in select * from public.grapheur_espaces s where s.devoir_doc = x.id and s.proprietaire = any(ids) and s.id <> P.id loop
          update public.grapheur_espaces set devoir_doc = null, rendu_le = null, titre = left(titre, 90) || ' (ancienne copie individuelle)' where id = Q.id;
          insert into public.grapheur_invites (espace, eleve) select Q.id, u from unnest(ids) u where u <> Q.proprietaire on conflict do nothing;
          fusions := fusions + 1;
        end loop;
        insert into public.grapheur_invites (espace, eleve) select P.id, u from unnest(ids) u where u <> P.proprietaire on conflict do nothing;
      end loop;
    end loop;
  end if;

  delete from public.cours_groupes where devoir = p_devoir;
  insert into public.cours_groupes (devoir, eleve, groupe) select p_devoir, eleve, groupe from pg_temp.cours_nouv;
  return jsonb_build_object('groupes', nb, 'copies_fusionnees', fusions, 'copies_separees', separees);
end $function$;

-- Professeur : niveau d'un seul élève (le retour écrit reste commun au groupe)
create or replace function public.cours_niveau(p_devoir uuid, p_eleve uuid, p_niveau text) returns void
 language plpgsql security definer set search_path to ''
as $$
begin
  if not public.cours_prof_devoir(p_devoir) or p_eleve not in (select public.cours_eleves_cibles(p_devoir)) then
    raise exception 'Élève introuvable pour ce devoir.' using errcode = 'P0001'; end if;
  insert into public.cours_rendus (devoir, eleve) values (p_devoir, p_eleve) on conflict do nothing;
  update public.cours_rendus set niveau = nullif(left(trim(coalesce(p_niveau, '')), 20), '') where devoir = p_devoir and eleve = p_eleve;
end $$;

-- Ouverture d'une copie : celle du groupe si l'élève en fait partie
create or replace function public.cours_doc_ouvrir(p_doc uuid)
 returns jsonb
 language plpgsql security definer set search_path to ''
as $function$
declare x public.cours_devoir_docs; d public.cours_devoirs; c uuid; src jsonb; gr uuid;
begin
  select * into x from public.cours_devoir_docs where id = p_doc;
  if x.id is null then raise exception 'Document introuvable.' using errcode = 'P0001'; end if;
  select * into d from public.cours_devoirs where id = x.devoir;
  if public.cours_prof_devoir(d.id) then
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
  select groupe into gr from public.cours_groupes where devoir = d.id and eleve = auth.uid();
  perform pg_advisory_xact_lock(hashtext(x.id::text || coalesce(gr::text, auth.uid()::text)));   -- deux camarades qui ouvrent en même temps ne créent qu'une copie
  c := public.cours_espace_copie(x.id, auth.uid());
  if c is null then
    select etat into src from public.grapheur_espaces where id = x.source;
    insert into public.grapheur_espaces (proprietaire, outil, titre, etat, devoir_doc, rendu_le)
    values (auth.uid(), x.outil, x.titre, coalesce(src, x.etat), x.id,
            (select rendu_le from public.cours_rendus where devoir = d.id and eleve = auth.uid())) returning id into c;
    insert into public.grapheur_invites (espace, eleve) select c, m from public.cours_membres(d.id, auth.uid()) m where m <> auth.uid() on conflict do nothing;
  end if;
  return jsonb_build_object('espace', c, 'mode', 'copie', 'lecture_seule', false);
end $function$;

-- Rendre / annuler le rendu : pour tout le groupe
create or replace function public.cours_rendre(p_devoir uuid, p_rendre boolean)
 returns void
 language plpgsql security definer set search_path to ''
as $function$
declare r public.cours_rendus;
begin
  if not (public.est_eleve() and public.cours_cible(p_devoir, auth.uid())) then raise exception 'Devoir introuvable.' using errcode = 'P0001'; end if;
  insert into public.cours_rendus (devoir, eleve) select p_devoir, m from public.cours_membres(p_devoir, auth.uid()) m on conflict do nothing;
  select * into r from public.cours_rendus where devoir = p_devoir and eleve = auth.uid() for update;
  if p_rendre then
    update public.cours_rendus set rendu_le = clock_timestamp() where devoir = p_devoir and eleve in (select public.cours_membres(p_devoir, auth.uid()));
    update public.grapheur_espaces set rendu_le = clock_timestamp() where proprietaire in (select public.cours_membres(p_devoir, auth.uid()))
      and devoir_doc in (select id from public.cours_devoir_docs where devoir = p_devoir);
  else
    if r.rendu_le is not null and r.retour_le is not null and r.retour_le >= r.rendu_le then
      raise exception 'Votre professeur a déjà répondu : le rendu ne peut plus être annulé.' using errcode = 'P0001'; end if;
    update public.cours_rendus set rendu_le = null where devoir = p_devoir and eleve in (select public.cours_membres(p_devoir, auth.uid()));
    update public.grapheur_espaces set rendu_le = null where proprietaire in (select public.cours_membres(p_devoir, auth.uid()))
      and devoir_doc in (select id from public.cours_devoir_docs where devoir = p_devoir);
  end if;
end $function$;

-- Retour du professeur : commentaire, niveau par défaut et « renvoyer » valent pour tout le groupe (puis cours_niveau pour ajuster un élève)
create or replace function public.cours_retour(p_devoir uuid, p_eleve uuid, p_retour text, p_niveau text, p_renvoyer boolean default false)
 returns void
 language plpgsql security definer set search_path to ''
as $function$
begin
  if not public.cours_prof_devoir(p_devoir) or p_eleve not in (select public.cours_eleves_cibles(p_devoir)) then
    raise exception 'Élève introuvable pour ce devoir.' using errcode = 'P0001'; end if;
  insert into public.cours_rendus (devoir, eleve) select p_devoir, m from public.cours_membres(p_devoir, p_eleve) m on conflict do nothing;
  update public.cours_rendus set retour = nullif(left(trim(coalesce(p_retour, '')), 1000), ''), niveau = nullif(left(trim(coalesce(p_niveau, '')), 20), ''),
         retour_le = clock_timestamp(), rendu_le = case when p_renvoyer then null else rendu_le end
   where devoir = p_devoir and eleve in (select public.cours_membres(p_devoir, p_eleve));
  if p_renvoyer then
    update public.grapheur_espaces set rendu_le = null where proprietaire in (select public.cours_membres(p_devoir, p_eleve))
      and devoir_doc in (select id from public.cours_devoir_docs where devoir = p_devoir);
  end if;
end $function$;

-- Fiche du devoir (professeur) : + groupe de chaque élève ; la copie d'un groupe apparaît pour chacun de ses membres
create or replace function public.cours_devoir_detail(p_id uuid)
 returns jsonb
 language plpgsql stable security definer set search_path to ''
as $function$
declare d public.cours_devoirs;
begin
  if not public.cours_prof_devoir(p_id) then return null; end if;
  select * into d from public.cours_devoirs where id = p_id;
  return jsonb_build_object(
    'id', d.id, 'classe', d.classe_id, 'titre', d.titre, 'consigne', d.consigne, 'echeance', d.echeance, 'cibles', to_jsonb(d.cibles),
    'publie_le', d.publie_le, 'cree_le', d.cree_le,
    'docs', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'mode', x.mode, 'outil', x.outil, 'titre', x.titre, 'source', x.source,
                        'source_existe', x.source is not null, 'commun', x.commun) order by x.ordre) from public.cours_devoir_docs x where x.devoir = d.id), '[]'::jsonb),
    'eleves', coalesce((select jsonb_agg(jsonb_build_object('eleve', e.user_id, 'identifiant', e.identifiant, 'groupe', gr.groupe,
                        'rendu_le', r.rendu_le, 'retour', r.retour, 'niveau', r.niveau, 'retour_le', r.retour_le,
                        'copies', coalesce((select jsonb_object_agg(g.devoir_doc, jsonb_build_object('id', g.id, 'version', g.version, 'maj', g.maj))
                                            from public.grapheur_espaces g join public.cours_devoir_docs x on x.id = g.devoir_doc
                                            where x.devoir = d.id and x.mode = 'copie'
                                              and (g.proprietaire = e.user_id or exists (select 1 from public.grapheur_invites i where i.espace = g.id and i.eleve = e.user_id))), '{}'::jsonb))
                        order by e.identifiant)
                       from public.eleves e left join public.cours_rendus r on r.devoir = d.id and r.eleve = e.user_id
                       left join public.cours_groupes gr on gr.devoir = d.id and gr.eleve = e.user_id
                       where e.user_id in (select public.cours_eleves_cibles(d.id))), '[]'::jsonb));
end $function$;

-- Liste des devoirs de l'élève : + camarades du groupe ; la copie est celle du groupe
create or replace function public.cours_devoirs_eleve()
 returns jsonb
 language sql stable security definer set search_path to ''
as $function$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', d.id, 'titre', d.titre, 'consigne', d.consigne, 'echeance', d.echeance, 'publie_le', d.publie_le, 'auteur', coalesce(p.nom, 'votre professeur'),
           'rendu_le', r.rendu_le, 'retour', r.retour, 'niveau', r.niveau, 'retour_le', r.retour_le,
           'groupe', coalesce((select array_agg(e.identifiant order by e.identifiant) from public.cours_membres(d.id, auth.uid()) m join public.eleves e on e.user_id = m where m <> auth.uid()), '{}'),
           'docs', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'mode', x.mode, 'outil', x.outil, 'titre', x.titre,
                              'copie', case when x.mode = 'copie' then public.cours_espace_copie(x.id, auth.uid()) end,
                              'commence', x.mode = 'copie' and exists (select 1 from public.grapheur_espaces g where g.id = public.cours_espace_copie(x.id, auth.uid()) and g.version > 1))
                              order by x.ordre) from public.cours_devoir_docs x where x.devoir = d.id), '[]'::jsonb))
           order by d.echeance nulls last, d.publie_le desc), '[]'::jsonb)
  from public.cours_devoirs d left join public.professeurs p on p.user_id = d.auteur
  left join public.cours_rendus r on r.devoir = d.id and r.eleve = auth.uid()
  where public.est_eleve() and public.cours_cible(d.id, auth.uid());
$function$;

-- Cartes de « Ma classe » : « commencé par » compte aussi les membres invités dans la copie du groupe
create or replace function public.cours_devoirs_prof(p_classe uuid)
 returns table(id uuid, titre text, consigne text, echeance timestamptz, publie_le timestamptz, cree_le timestamptz, auteur text, toute_classe boolean, eleves integer, rendus integer, corriges integer, docs jsonb, commences integer)
 language sql stable security definer set search_path to ''
as $function$
  select d.id, d.titre, d.consigne, d.echeance, d.publie_le, d.cree_le, coalesce(p.nom, '?'), d.cibles is null,
         (select count(*)::int from public.cours_eleves_cibles(d.id)),
         (select count(*)::int from public.cours_rendus r where r.devoir = d.id and r.rendu_le is not null and r.eleve in (select public.cours_eleves_cibles(d.id))),
         (select count(*)::int from public.cours_rendus r where r.devoir = d.id and r.retour_le is not null and r.eleve in (select public.cours_eleves_cibles(d.id))),
         coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'mode', x.mode, 'outil', x.outil, 'titre', x.titre) order by x.ordre) from public.cours_devoir_docs x where x.devoir = d.id), '[]'::jsonb),
         (select count(*)::int from public.cours_eleves_cibles(d.id) c where exists (
            select 1 from public.grapheur_espaces e join public.cours_devoir_docs x on x.id = e.devoir_doc
            where x.devoir = d.id and (e.proprietaire = c or exists (select 1 from public.grapheur_invites i where i.espace = e.id and i.eleve = c))))
  from public.cours_devoirs d left join public.professeurs p on p.user_id = d.auteur
  where public.est_prof() and public.prof_de_classe(p_classe) and d.classe_id = p_classe
  order by coalesce(d.publie_le, d.cree_le) desc;
$function$;

-- Lecture d'un document : pour une copie, le rendu / retour affichés sont ceux du lecteur (élève du groupe) ; + camarades du groupe
create or replace function public.grapheur_lire(p_id uuid)
 returns jsonb
 language plpgsql stable security definer set search_path to ''
as $function$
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
    select * into r from public.cours_rendus where devoir = d.id and eleve = case when x.mode = 'copie' and not public.est_eleve() then g.proprietaire else auth.uid() end;
    cours := jsonb_build_object('devoir', d.id, 'doc', x.id, 'mode', x.mode, 'titre', d.titre, 'consigne', d.consigne, 'echeance', d.echeance,
                               'rendu_le', r.rendu_le, 'retour', r.retour, 'niveau', r.niveau, 'retour_le', r.retour_le, 'remarques', g.remarques,
                               'groupe', case when x.mode = 'copie' then to_jsonb(coalesce((select array_agg(e2.identifiant order by e2.identifiant)
                                           from public.cours_membres(d.id, case when public.est_eleve() then auth.uid() else g.proprietaire end) mm join public.eleves e2 on e2.user_id = mm
                                           where mm <> case when public.est_eleve() then auth.uid() else g.proprietaire end), '{}')) end);
  end if;
  return jsonb_build_object('id', g.id, 'titre', g.titre, 'principal', g.cle is not null, 'etat', g.etat, 'version', g.version, 'maj', g.maj,
                            'proprietaire', ident, 'membres', case when lecture then '[]'::jsonb else to_jsonb(mem) end, 'moi_proprio', g.proprietaire = auth.uid(),
                            'lecture_seule', lecture, 'cours', cours,
                            'devoir', case when g.modele is null then null else jsonb_build_object('modele', g.modele, 'consigne', m.consigne, 'echeance', m.echeance,
                                        'rendu_le', g.rendu_le, 'retour', g.retour, 'niveau', g.niveau, 'retour_le', g.retour_le, 'remarques', g.remarques) end);
end $function$;

revoke execute on function public.cours_groupes_definir(uuid, jsonb, jsonb), public.cours_niveau(uuid, uuid, text) from public, anon;
grant execute on function public.cours_groupes_definir(uuid, jsonb, jsonb), public.cours_niveau(uuid, uuid, text) to authenticated;
