-- ═══════════════════════════════════════════════════════════════════════════════
--  37 — Devoirs (suite du 36) : date limite, suivi par élève, rendu, retour du professeur — comme dans Google Classroom
--  • Un modèle déposé devient un « devoir » : date limite facultative.
--  • Élève : « Rendre » sa copie (elle est alors figée, en lecture seule) ; il peut annuler son rendu tant que le professeur n'a rien répondu.
--  • Professeur : tableau de suivi (pas de copie / copie prise / en cours / rendu / en retard), commentaire + niveau (texte libre court : « A », « 14/20 », « Acquis »…),
--    et « Renvoyer pour correction » (la copie est rouverte à l'élève).
--  • Les copies figées ne peuvent plus être écrites (grapheur_ecrire refuse).
--  Prérequis : 34, 35 et 36 exécutés. Peut être relancé sans risque.
-- ═══════════════════════════════════════════════════════════════════════════════
alter table public.grapheur_modeles add column if not exists echeance timestamptz;
alter table public.grapheur_espaces add column if not exists rendu_le timestamptz;
alter table public.grapheur_espaces add column if not exists retour text check (retour is null or char_length(retour) <= 1000);
alter table public.grapheur_espaces add column if not exists niveau text check (niveau is null or char_length(niveau) <= 20);
alter table public.grapheur_espaces add column if not exists retour_le timestamptz;

-- Déposer : même fonction, avec une date limite facultative
drop function if exists public.grapheur_modele_deposer(text, text, text, jsonb, uuid[]);
create or replace function public.grapheur_modele_deposer(p_outil text, p_titre text, p_consigne text, p_etat jsonb, p_classes uuid[], p_echeance timestamptz default null) returns integer
language plpgsql security definer set search_path = '' as $$
declare c uuid; n integer := 0;
begin
  if not public.est_prof() then raise exception 'Réservé aux professeurs.' using errcode = 'P0001'; end if;
  if p_outil not in ('grapheur', 'tableur', 'texte') then raise exception 'Outil inconnu.' using errcode = 'P0001'; end if;
  if p_classes is null or coalesce(array_length(p_classes, 1), 0) = 0 then raise exception 'Choisissez au moins une classe.' using errcode = 'P0001'; end if;
  foreach c in array p_classes loop
    if public.prof_de_classe(c) then
      insert into public.grapheur_modeles (auteur, classe_id, outil, titre, consigne, etat, echeance)
      values (auth.uid(), c, p_outil, left(coalesce(nullif(trim(p_titre), ''), 'Modèle'), 60), nullif(left(trim(coalesce(p_consigne, '')), 600), ''), p_etat, p_echeance);
      n := n + 1;
    end if;
  end loop;
  if n = 0 then raise exception 'Aucune de ces classes n''est la vôtre.' using errcode = 'P0001'; end if;
  return n;
end $$;

-- Professeur : modifier la date limite d'un devoir déjà déposé
create or replace function public.grapheur_devoir_echeance(p_id uuid, p_echeance timestamptz) returns void
language sql security definer set search_path = '' as $$
  update public.grapheur_modeles m set echeance = p_echeance where m.id = p_id and public.est_prof() and public.prof_de_classe(m.classe_id);
$$;

-- Professeur : mes devoirs (avec nombre de copies prises et de copies rendues)
drop function if exists public.grapheur_modeles_prof(text);
create or replace function public.grapheur_modeles_prof(p_outil text) returns table (id uuid, classe_id uuid, classe_nom text, titre text, consigne text, cree_le timestamptz, copies bigint, eleves bigint, echeance timestamptz, rendus bigint)
language sql stable security definer set search_path = '' as $$
  select m.id, m.classe_id, c.nom, m.titre, m.consigne, m.cree_le,
         (select count(*) from public.grapheur_espaces e where e.modele = m.id),
         (select count(*) from public.eleves el where el.classe_id = m.classe_id),
         m.echeance,
         (select count(*) from public.grapheur_espaces e where e.modele = m.id and e.rendu_le is not null)
  from public.grapheur_modeles m join public.classes c on c.id = m.classe_id
  where public.est_prof() and m.outil = p_outil and public.prof_de_classe(m.classe_id)
  order by m.cree_le desc;
$$;

-- Élève : devoirs de ma classe, avec l'état de ma copie
drop function if exists public.grapheur_modeles_recus(text);
create or replace function public.grapheur_modeles_recus(p_outil text) returns table (id uuid, titre text, consigne text, auteur text, cree_le timestamptz, copie uuid, echeance timestamptz, rendu_le timestamptz, retour text, niveau text, retour_le timestamptz)
language sql stable security definer set search_path = '' as $$
  select m.id, m.titre, m.consigne, coalesce(p.nom, 'votre professeur'), m.cree_le, e.id, m.echeance, e.rendu_le, e.retour, e.niveau, e.retour_le
  from public.grapheur_modeles m left join public.professeurs p on p.user_id = m.auteur
  left join public.grapheur_espaces e on e.proprietaire = auth.uid() and e.modele = m.id
  where public.est_eleve() and m.classe_id = public.ma_classe() and m.outil = p_outil
  order by m.cree_le desc;
$$;

-- Professeur : suivi d'un devoir, élève par élève (copie = null : pas encore prise)
create or replace function public.grapheur_devoir_suivi(p_modele uuid) returns table (eleve uuid, identifiant text, copie uuid, version integer, maj timestamptz, rendu_le timestamptz, retour text, niveau text, retour_le timestamptz)
language sql stable security definer set search_path = '' as $$
  select el.user_id, el.identifiant, e.id, e.version, e.maj, e.rendu_le, e.retour, e.niveau, e.retour_le
  from public.grapheur_modeles m join public.eleves el on el.classe_id = m.classe_id
  left join public.grapheur_espaces e on e.modele = m.id and e.proprietaire = el.user_id
  where m.id = p_modele and public.est_prof() and public.prof_de_classe(m.classe_id)
  order by el.identifiant;
$$;

-- Élève : rendre sa copie (p_rendre = true) ou annuler le rendu (tant que le professeur n'a pas répondu depuis)
create or replace function public.grapheur_devoir_rendre(p_copie uuid, p_rendre boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare g public.grapheur_espaces;
begin
  select * into g from public.grapheur_espaces where id = p_copie for update;
  if g.id is null or g.proprietaire is distinct from auth.uid() or g.modele is null then raise exception 'Copie introuvable.' using errcode = 'P0001'; end if;
  if p_rendre then
    update public.grapheur_espaces set rendu_le = clock_timestamp() where id = g.id;
  else
    if g.rendu_le is not null and g.retour_le is not null and g.retour_le >= g.rendu_le then
      raise exception 'Votre professeur a déjà répondu : le rendu ne peut plus être annulé.' using errcode = 'P0001'; end if;
    update public.grapheur_espaces set rendu_le = null where id = g.id;
  end if;
end $$;

-- Professeur : commentaire et niveau sur une copie ; p_renvoyer = true rouvre la copie à l'élève
create or replace function public.grapheur_devoir_retour(p_copie uuid, p_retour text, p_niveau text, p_renvoyer boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare g public.grapheur_espaces;
begin
  select * into g from public.grapheur_espaces where id = p_copie for update;
  if g.id is null or g.modele is null or not public.prof_de_eleve(g.proprietaire) then raise exception 'Copie introuvable.' using errcode = 'P0001'; end if;
  update public.grapheur_espaces
     set retour = nullif(left(trim(coalesce(p_retour, '')), 1000), ''), niveau = nullif(left(trim(coalesce(p_niveau, '')), 20), ''),
         retour_le = clock_timestamp(), rendu_le = case when p_renvoyer then null else rendu_le end
   where id = g.id;
end $$;

-- Écrire : refusé tant que la copie est rendue
create or replace function public.grapheur_ecrire(p_id uuid, p_version integer, p_etat jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g public.grapheur_espaces;
begin
  select * into g from public.grapheur_espaces where id = p_id for update;
  if g.id is null or not (g.proprietaire = auth.uid()
       or exists (select 1 from public.grapheur_invites where espace = g.id and eleve = auth.uid())) then
    raise exception 'Fenêtre introuvable.' using errcode = 'P0001'; end if;
  if g.rendu_le is not null then raise exception 'Copie rendue : elle ne peut plus être modifiée (annulez le rendu pour la rouvrir).' using errcode = 'P0001'; end if;
  if g.version <> p_version then
    return jsonb_build_object('ok', false, 'version', g.version, 'etat', g.etat);
  end if;
  update public.grapheur_espaces set etat = p_etat, version = g.version + 1, maj = now() where id = p_id;
  return jsonb_build_object('ok', true, 'version', g.version + 1);
end $$;

-- Lire : ajoute les informations de devoir (consigne, date limite, rendu, retour du professeur)
create or replace function public.grapheur_lire(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g public.grapheur_espaces; ident text; mem text[]; m public.grapheur_modeles;
begin
  select * into g from public.grapheur_espaces where id = p_id;
  if g.id is null then return null; end if;
  if not (g.proprietaire = auth.uid()
          or exists (select 1 from public.grapheur_invites where espace = g.id and eleve = auth.uid())
          or public.prof_de_eleve(g.proprietaire)) then return null; end if;
  select identifiant into ident from public.eleves where user_id = g.proprietaire;
  select coalesce(array_agg(ie.identifiant order by ie.identifiant), '{}') into mem
    from public.grapheur_invites i join public.eleves ie on ie.user_id = i.eleve where i.espace = g.id;
  if g.modele is not null then select * into m from public.grapheur_modeles where id = g.modele; end if;
  return jsonb_build_object('id', g.id, 'titre', g.titre, 'principal', g.cle is not null, 'etat', g.etat, 'version', g.version, 'maj', g.maj,
                            'proprietaire', ident, 'membres', to_jsonb(mem), 'moi_proprio', g.proprietaire = auth.uid(),
                            'devoir', case when g.modele is null then null else jsonb_build_object('modele', g.modele, 'consigne', m.consigne, 'echeance', m.echeance,
                                        'rendu_le', g.rendu_le, 'retour', g.retour, 'niveau', g.niveau, 'retour_le', g.retour_le) end);
end $$;

revoke all on function public.grapheur_modele_deposer(text, text, text, jsonb, uuid[], timestamptz), public.grapheur_devoir_echeance(uuid, timestamptz),
  public.grapheur_modeles_prof(text), public.grapheur_modeles_recus(text), public.grapheur_devoir_suivi(uuid), public.grapheur_devoir_rendre(uuid, boolean),
  public.grapheur_devoir_retour(uuid, text, text, boolean), public.grapheur_ecrire(uuid, integer, jsonb), public.grapheur_lire(uuid) from public, anon;
grant execute on function public.grapheur_modele_deposer(text, text, text, jsonb, uuid[], timestamptz), public.grapheur_devoir_echeance(uuid, timestamptz),
  public.grapheur_modeles_prof(text), public.grapheur_modeles_recus(text), public.grapheur_devoir_suivi(uuid), public.grapheur_devoir_rendre(uuid, boolean),
  public.grapheur_devoir_retour(uuid, text, text, boolean), public.grapheur_ecrire(uuid, integer, jsonb), public.grapheur_lire(uuid) to authenticated;
