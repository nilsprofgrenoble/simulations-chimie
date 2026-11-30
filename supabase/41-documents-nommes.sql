-- 41 · Documents nommés (tableur, texte, grapheur) : chaque élève ET chaque professeur a autant de documents que souhaité (30 par outil), enregistrés dans son compte.
--  • l'ancien « Mon tableur / Mon document / Mon grapheur » devient un document comme les autres (renommable) : la 1re ouverture de l'outil le convertit ;
--  • propriétaire = n'importe quel compte (élève ou professeur) ; le partage avec des camarades reste réservé aux élèves ;
--  • renommer, lister, retrouver le dernier document ouvert.
alter table public.grapheur_espaces drop constraint if exists grapheur_espaces_proprietaire_fkey;
alter table public.grapheur_espaces add constraint grapheur_espaces_proprietaire_fkey foreign key (proprietaire) references auth.users (id) on delete cascade;

-- Retrouver (ou créer) le document à ouvrir : l'ancien « principal » est converti, puis on prend le document le plus récent ; s'il n'y en a aucun, on crée « Mon … » avec l'état proposé
create or replace function public.grapheur_doc_assurer(p_outil text, p_etat jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare r uuid;
begin
  if not (public.est_eleve() or public.est_prof()) then raise exception 'Réservé aux comptes connectés.' using errcode = 'P0001'; end if;
  if p_outil not in ('grapheur', 'tableur', 'texte') then raise exception 'Outil inconnu.' using errcode = 'P0001'; end if;
  update public.grapheur_espaces set cle = null where proprietaire = auth.uid() and outil = p_outil and cle is not null;
  select g.id into r from public.grapheur_espaces g where g.proprietaire = auth.uid() and g.outil = p_outil and g.modele is null order by g.maj desc limit 1;
  if r is null then
    insert into public.grapheur_espaces (proprietaire, outil, titre, etat)
    values (auth.uid(), p_outil, case p_outil when 'tableur' then 'Mon tableur' when 'texte' then 'Mon document' else 'Mon grapheur' end, coalesce(p_etat, '{}'::jsonb)) returning id into r;
  end if;
  return r;
end $$;

-- Mes documents d'un outil : les miens, ceux qu'on a partagés avec moi, mes copies de devoirs
create or replace function public.grapheur_documents(p_outil text) returns table (id uuid, titre text, proprietaire text, moi_proprio boolean, membres text[], maj timestamptz, devoir boolean, rendu_le timestamptz)
language sql stable security definer set search_path = '' as $$
  select g.id, g.titre, coalesce(el.identifiant, pr.nom, '?'), (g.proprietaire = auth.uid()),
         coalesce((select array_agg(ie.identifiant order by ie.identifiant) from public.grapheur_invites i join public.eleves ie on ie.user_id = i.eleve where i.espace = g.id), '{}'),
         g.maj, (g.modele is not null), g.rendu_le
  from public.grapheur_espaces g
  left join public.eleves el on el.user_id = g.proprietaire left join public.professeurs pr on pr.user_id = g.proprietaire
  where (public.est_eleve() or public.est_prof()) and g.outil = p_outil
    and (g.proprietaire = auth.uid() or exists (select 1 from public.grapheur_invites i where i.espace = g.id and i.eleve = auth.uid()))
  order by g.maj desc;
$$;

-- Renommer un de mes documents (pas une copie de devoir : son titre est celui du devoir)
create or replace function public.grapheur_renommer(p_id uuid, p_titre text) returns void
language plpgsql security definer set search_path = '' as $$
declare t text := left(trim(coalesce(p_titre, '')), 60);
begin
  if t = '' then raise exception 'Le nom ne peut pas être vide.' using errcode = 'P0001'; end if;
  update public.grapheur_espaces set titre = t where id = p_id and proprietaire = auth.uid() and modele is null;
  if not found then raise exception 'Document introuvable (ou copie de devoir : son nom ne change pas).' using errcode = 'P0001'; end if;
end $$;

-- Créer un document (élève ou professeur), 30 au plus par outil
create or replace function public.grapheur_creer(p_titre text, p_etat jsonb, p_outil text default 'grapheur') returns uuid
language plpgsql security definer set search_path = '' as $$
declare nouvel uuid;
begin
  if not (public.est_eleve() or public.est_prof()) then raise exception 'Réservé aux comptes connectés.' using errcode = 'P0001'; end if;
  if p_outil not in ('grapheur', 'tableur', 'texte') then raise exception 'Outil inconnu.' using errcode = 'P0001'; end if;
  if (select count(*) from public.grapheur_espaces where proprietaire = auth.uid() and cle is null and modele is null and outil = p_outil) >= 30 then
    raise exception 'Vous avez déjà 30 documents dans cet outil : supprimez-en quelques-uns.' using errcode = 'P0001'; end if;
  insert into public.grapheur_espaces (proprietaire, titre, etat, outil)
  values (auth.uid(), left(coalesce(nullif(trim(p_titre), ''), 'Sans titre'), 60), p_etat, p_outil) returning id into nouvel;
  return nouvel;
end $$;

revoke all on function public.grapheur_doc_assurer(text, jsonb), public.grapheur_documents(text), public.grapheur_renommer(uuid, text), public.grapheur_creer(text, jsonb, text) from public, anon;
grant execute on function public.grapheur_doc_assurer(text, jsonb), public.grapheur_documents(text), public.grapheur_renommer(uuid, text), public.grapheur_creer(text, jsonb, text) to authenticated;

-- grapheur_lire : le propriétaire peut aussi être un professeur (son nom s'affiche à la place de l'identifiant élève)
create or replace function public.grapheur_lire(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g public.grapheur_espaces; ident text; mem text[]; m public.grapheur_modeles;
begin
  select * into g from public.grapheur_espaces where id = p_id;
  if g.id is null then return null; end if;
  if not (g.proprietaire = auth.uid()
          or exists (select 1 from public.grapheur_invites where espace = g.id and eleve = auth.uid())
          or public.prof_de_eleve(g.proprietaire)) then return null; end if;
  select coalesce((select identifiant from public.eleves where user_id = g.proprietaire), (select nom from public.professeurs where user_id = g.proprietaire)) into ident;
  select coalesce(array_agg(ie.identifiant order by ie.identifiant), '{}') into mem
    from public.grapheur_invites i join public.eleves ie on ie.user_id = i.eleve where i.espace = g.id;
  if g.modele is not null then select * into m from public.grapheur_modeles where id = g.modele; end if;
  return jsonb_build_object('id', g.id, 'titre', g.titre, 'principal', g.cle is not null, 'etat', g.etat, 'version', g.version, 'maj', g.maj,
                            'proprietaire', ident, 'membres', to_jsonb(mem), 'moi_proprio', g.proprietaire = auth.uid(),
                            'devoir', case when g.modele is null then null else jsonb_build_object('modele', g.modele, 'consigne', m.consigne, 'echeance', m.echeance,
                                        'rendu_le', g.rendu_le, 'retour', g.retour, 'niveau', g.niveau, 'retour_le', g.retour_le, 'remarques', g.remarques) end);
end $$;

-- Prendre un devoir : la limite ne compte plus que les copies de devoirs (les documents nommés ont leur propre limite)
create or replace function public.grapheur_modele_prendre(p_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare m public.grapheur_modeles; existante uuid; nouvelle uuid;
begin
  if not public.est_eleve() then raise exception 'Réservé aux élèves connectés.' using errcode = 'P0001'; end if;
  select * into m from public.grapheur_modeles where id = p_id and classe_id = public.ma_classe();
  if m.id is null then raise exception 'Ce modèle n''est pas disponible.' using errcode = 'P0001'; end if;
  select id into existante from public.grapheur_espaces where proprietaire = auth.uid() and modele = m.id;
  if existante is not null then return existante; end if;
  if (select count(*) from public.grapheur_espaces where proprietaire = auth.uid() and modele is not null) >= 60 then
    raise exception 'Vous avez trop de copies de devoirs : supprimez-en quelques-unes.' using errcode = 'P0001'; end if;
  insert into public.grapheur_espaces (proprietaire, titre, etat, outil, modele) values (auth.uid(), m.titre, m.etat, m.outil, m.id) returning id into nouvelle;
  return nouvelle;
end $$;
